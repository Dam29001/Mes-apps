"""Mijote · serveur HTTP local, import de pages publiques et OCR français."""
import concurrent.futures
import io
import ipaddress
import json
import os
import re
import socket
import subprocess
import threading
from html import unescape
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urljoin, urlsplit

from lxml import html
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent
LIMIT = 5_000_000
SLOTS = threading.BoundedSemaphore(4)
DNS = concurrent.futures.ThreadPoolExecutor(max_workers=4)


def safe_url(url):
    p = urlsplit(url)
    if (len(url) > 4096 or p.scheme not in ('https', 'http') or not p.hostname
            or p.username or p.password or p.port not in (None, 80, 443)
            or re.search(r'[\x00-\x20\\]', url) or '%' in p.netloc):
        raise ValueError("Utilisez l’adresse HTTP ou HTTPS d’une page de recette.")
    host = p.hostname.encode('idna').decode()
    if host == 'localhost' or '.' not in host or host.rstrip('.').endswith(('.local', '.internal', '.localhost', '.lan', '.home.arpa')):
        raise ValueError("Choisissez une page de recette publique.")
    try:
        literal = ipaddress.ip_address(host)
    except ValueError:
        literal = None
    if literal and (not literal.is_global or literal.is_multicast):
        raise ValueError("Choisissez une page de recette publique.")
    if os.getenv('MIJOTE_TRUST_PROXY') == '1':
        proxy = os.environ.get(p.scheme + '_proxy') or os.environ.get(p.scheme.upper() + '_PROXY')
        if not proxy:
            raise ValueError("Le proxy de sortie configuré est indisponible.")
        return ['--proxy', proxy, '--noproxy', '']
    addresses = {row[4][0] for row in DNS.submit(socket.getaddrinfo, host, p.port or 443).result(timeout=4)}
    if not addresses or any(not ipaddress.ip_address(a).is_global or ipaddress.ip_address(a).is_multicast for a in addresses):
        raise ValueError("Choisissez une page de recette publique.")
    address = sorted(addresses, key=lambda a: ':' in a)[0]
    address = f'[{address}]' if ':' in address else address
    port = p.port or (443 if p.scheme == 'https' else 80)
    return ['--noproxy', '*', '--resolve', f'{host}:{port}:{address}']


def fetch(url):
    # Validate every redirect. Pin DNS for direct connections. A configured outbound
    # proxy must itself forbid private destinations, as it resolves hosts independently.
    for _ in range(5):
        connection = safe_url(url)
        proc = subprocess.run(['curl', '-gsS', '--proto', '=http,https', '--max-time', '9',
                               '--connect-timeout', '4', '--max-filesize', str(LIMIT),
                               *connection, '--compressed',
                               '-A', 'Mozilla/5.0 (compatible; Mijote/1.0)', '-w',
                               '\n%{response_code}\n%{redirect_url}', '--', url],
                              capture_output=True, timeout=11)
        if proc.returncode:
            raise ValueError("Cette page ne peut pas être lue pour le moment.")
        body, status, redirect = proc.stdout.rsplit(b'\n', 2)
        if status in (b'301', b'302', b'303', b'307', b'308') and redirect:
            url = urljoin(url, redirect.decode())
            continue
        if status != b'200' or len(body) > LIMIT:
            raise ValueError("Le site limite l’accès à cette recette.")
        return body, url
    raise ValueError("La page redirige trop de fois.")


def words(value):
    if isinstance(value, dict):
        return words(value.get('text') or value.get('name'))
    if not isinstance(value, (str, int, float)):
        return ''
    return ' '.join(unescape(re.sub('<[^>]+>', ' ', str(value))).split())


def sequence(value):
    return value if isinstance(value, list) else [value] if value else []


def steps(value):
    result = []
    for item in sequence(value):
        if isinstance(item, dict) and item.get('itemListElement'):
            result.extend(steps(item['itemListElement']))
        elif isinstance(item, str):
            result.extend(filter(None, map(words, re.split(r'\n|<br\s*/?>|</p>', item))))
        elif words(item):
            result.append(words(item))
    return result


def recipes(obj):
    if isinstance(obj, dict):
        if any(str(t).split('/')[-1].lower() == 'recipe' for t in sequence(obj.get('@type'))):
            yield obj
        for v in obj.values():
            yield from recipes(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from recipes(v)


def duration(v):
    m = re.fullmatch(r'PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?', words(v), re.I)
    if m:
        return ' '.join(n + u for n, u in zip(m.groups(), [' h', ' min', ' s']) if n)
    return words(v)



def linked_nodes(value, refs):
    for item in sequence(value):
        if isinstance(item, dict) and isinstance(item.get('@id'), str):
            item = {**refs.get(item['@id'], {}), **item}
        yield item


def media_fields(url, images, videos, refs=None):
    refs = refs or {}

    def address(value):
        if not isinstance(value, str) or not value.strip() or value.startswith('#'):
            return ''
        try:
            resolved = urljoin(url, value.strip())
            return resolved if urlsplit(resolved).scheme in ('https', 'http') else ''
        except ValueError:
            return ''

    photos = []
    for image in linked_nodes(images, refs):
        src = address((image.get('contentUrl') or image.get('url')) if isinstance(image, dict) else image)
        if src and src not in photos:
            photos.append(src)
    # WordPress often declares several crops of the same photograph.
    unique_photos = []
    for src in photos:
        original = re.sub(r'-\d{2,5}x\d{2,5}(?=\.(?:jpe?g|png|webp)(?:[?#]|$))', '', src, flags=re.I)
        preferred = original if original in photos else src
        if preferred not in unique_photos:
            unique_photos.append(preferred)
    photos = unique_photos
    video = ''
    direct = False
    for item in linked_nodes(videos, refs):
        direct_url = address(item.get('contentUrl')) if isinstance(item, dict) else ''
        link = (item.get('embedUrl') or item.get('url')) if isinstance(item, dict) else item
        video = direct_url or address(link)
        if video:
            direct = bool(direct_url)
            break
    return dict(photo=photos[0] if photos else '', photos=photos[1:], video=video, videoDirect=direct)


SECTION = re.compile(r'^(ingr[eé]dients?|[eé]tapes?(?: de (?:la )?pr[eé]paration)?|pr[eé]paration(?: de la recette)?|instructions?|directions?|method|m[eé]thode)\s*(?:[:：]|$)', re.I)
COOK_ACTION = re.compile(r'^(?:pr[eé]chauff|chauff|m[eé]lang|ajout|vers|faites|faire |laiss|cuir|enfourn|r[âa]p|coup|portez|fouett|mix|[eé]goutt|rinc|serv|incorpor|place[rz]|[eé]minc|p[eé]tr|bake\b|heat\b|mix\b|stir\b|add\b|cook\b|whisk\b|preheat\b)', re.I)
QUANTITY = re.compile(r'^(?:[¼½¾⅓⅔]|\d+(?:[.,/]\d+)?\s*(?:g|kg|cl|ml|l|cups?|tbsp|tsp|cuillères?)\b)', re.I)
NOISE = re.compile(r'^(?:abonnez|inscrivez|newsletter|suivez.moi|découvrez aussi|vous aimerez|leave a (?:reply|comment)|subscribe|sign up|share this|#|@)', re.I)


def readable_recipe(article, title):
    """Garder les rubriques culinaires, avec une lecture prudente des pages sans rubriques."""
    lines = []
    section = None
    rank = 7
    nodes = article.xpath('.//h2|.//h3|.//h4|.//h5|.//h6|.//li[not(.//li)]|.//p[not(ancestor::li)]')
    has_sections = any(SECTION.match(' '.join(n.text_content().split())) for n in nodes)
    scope = None
    seen_list = False
    for node in nodes:
        if scope is not None and scope not in node.iterancestors():
            section = None
            scope = None
        line = ' '.join(node.text_content().split())
        if not line or NOISE.match(line):
            continue
        heading = node.tag.startswith('h')
        marker = SECTION.match(line)
        if marker:
            seen_list = False
            section = 'Ingredients' if marker[1].lower().startswith('ingr') else 'Instructions'
            rank = int(node.tag[1]) if heading else 6
            scope = node.getparent() if node.getnext() is not None else None
            lines.append(section)
            rest = line[marker.end():].strip()
            if rest:
                lines.append(rest)
        elif heading:
            if int(node.tag[1]) <= rank or not re.match(r'^(?:pour |for |[eé]tape |step )', line, re.I):
                section = None
        elif section:
            if node.tag == 'li':
                seen_list = True
            elif seen_list and not (QUANTITY.match(line) or COOK_ACTION.match(line)):
                continue
            lines.append(line)
        elif not has_sections and (QUANTITY.match(line) or COOK_ACTION.match(line)):
            lines.extend(['Ingredients' if QUANTITY.match(line) else 'Instructions', line])
    if not any(line not in ('Ingredients', 'Instructions') for line in lines):
        return ''
    return '\n'.join(filter(None, [title, *lines]))


def parse_page(body, url):
    doc = html.fromstring(body, parser=html.HTMLParser(encoding='utf-8') if re.search(b'charset=["\']?utf-8', body[:10000], re.I) else None)
    def meta(key):
        return next(iter(doc.xpath('//meta[@property=$k or @name=$k]/@content', k=key)), '')
    source = meta('og:site_name') or urlsplit(url).hostname
    hostname = urlsplit(url).hostname or ''
    instagram = hostname == 'instagram.com' or hostname.endswith('.instagram.com')
    if instagram and ('/accounts/login' in urlsplit(url).path or '/challenge/' in urlsplit(url).path):
        raise ValueError("Instagram demande une connexion pour lire cette publication.")
    og_video = meta('og:video:secure_url') or meta('og:video:url') or meta('og:video')
    if og_video and meta('og:video:type').startswith('video/'):
        og_video = {'contentUrl': og_video}
    graphs = []
    refs = {}
    for node in doc.xpath('//script[contains(@type,"ld+json")]'):
        try:
            data = json.loads(node.text or '')
        except ValueError:
            continue
        graphs.append(data)
        for obj in sequence(data):
            if isinstance(obj, dict):
                for entry in [obj, *sequence(obj.get('@graph'))]:
                    if isinstance(entry, dict) and isinstance(entry.get('@id'), str):
                        refs[entry['@id']] = entry
    titles = doc.xpath('//h1')
    title = words(titles[0].text_content()) if titles else words(meta('og:title'))
    article = next(iter(doc.xpath('//article')), None)
    if article is None:
        article = next(iter(doc.xpath('//main')), doc)

    def recipe_media(images=None, video=None, region=None):
        region = article if region is None else region
        if not images:
            images = [meta('og:image')]
            for img in region.xpath('.//figure//img|.//li//img'):
                images.append(img.get('data-src') or img.get('src'))
        if not video:
            sources = region.xpath('.//video/@src | .//video/source/@src')
            video = {'contentUrl': sources[0]} if sources else og_video
            if not video:
                for frame in region.xpath('.//iframe[@src or @data-src]'):
                    embedded = urljoin(url, frame.get('src') or frame.get('data-src'))
                    if re.match(r'^https://(?:(?:www\.)?youtube(?:-nocookie)?\.com/embed/|player\.vimeo\.com/video/)', embedded, re.I):
                        video = embedded
                        break
        return media_fields(url, images, video, refs)

    for data in graphs:
        for r in recipes(data):
            ing = [words(x) for x in sequence(r.get('recipeIngredient')) if words(x)]
            st = steps(r.get('recipeInstructions'))
            if ing or st:
                servings = ' / '.join(map(words, sequence(r.get('recipeYield'))))
                images = list(sequence(r.get('image')))
                for step in linked_nodes(r.get('recipeInstructions'), refs):
                    if isinstance(step, dict):
                        images.extend(sequence(step.get('image')))
                media = recipe_media(images, r.get('video'))
                return dict(kind='recipe', title=words(r.get('name')), source=source, **media,
                            servings=servings, prep=duration(r.get('prepTime')), cook=duration(r.get('cookTime')),
                            ingredients=ing, steps=st, equipment=steps(r.get('tool')))
    for root in doc.xpath('//*[@itemscope and @itemtype]'):
        if not any(t.rstrip('/').endswith('/Recipe') for t in root.get('itemtype').split()):
            continue
        def props(key):
            nodes = root.xpath('.//*[contains(concat(" ", normalize-space(@itemprop), " "), $prop)]', prop=' '+key+' ')
            values = []
            for n in nodes:
                if key == 'recipeInstructions' and n.xpath('.//li'):
                    values.extend(words(li.text_content()) for li in n.xpath('.//li'))
                else:
                    values.append(words(n.get('content') or n.get('datetime') or n.get('src') or n.get('href') or n.text_content()))
            return [v for v in values if v]
        def prop(key):
            return next(iter(props(key)), '')
        ing, st = props('recipeIngredient') or props('ingredients'), props('recipeInstructions')
        if ing or st:
            video = {}
            for video_node in root.xpath('.//*[@itemprop="video"]//*[@itemprop="contentUrl" or @itemprop="embedUrl"]'):
                video[video_node.get('itemprop')] = video_node.get('content') or video_node.get('href') or video_node.get('src')
            return dict(kind='recipe', title=prop('name'), source=source, **recipe_media(props('image'), video, root),
                        servings=prop('recipeYield'), prep=duration(prop('prepTime')), cook=duration(prop('cookTime')),
                        equipment=props('tool'), ingredients=ing, steps=st)
    for node in doc.xpath('//script|//style|//nav|//footer|//aside|//header|//form|//noscript|//*[@role="complementary" or @role="navigation"]'):
        node.drop_tree()
    for node in doc.xpath('//*[@id or @class]'):
        if re.search(r'(?:^|[ _-])(?:comments?|reviews?|related|newsletter|rating|advertisement|social-share|author-bio)(?:$|[ _-])',
                     node.get('id', '') + ' ' + node.get('class', ''), re.I) and node.getparent() is not None:
            node.drop_tree()
    text = readable_recipe(article, title)
    if instagram and not text:
        text = meta('og:description') or meta('description')
    if not text:
        raise ValueError("La page ne fournit pas assez de texte pour reconnaître la recette.")
    return dict(kind='text', text=text[:50000], source=source, **recipe_media())


def recognize(body):
    with Image.open(io.BytesIO(body)) as im:
        if im.width * im.height > 22_000_000:
            raise ValueError("L’image est trop grande.")
        im = ImageOps.exif_transpose(im).convert('RGB')
        im.thumbnail((3000, 4000))
        buf = io.BytesIO()
        im.save(buf, 'PNG')
    p = subprocess.run(['tesseract', 'stdin', 'stdout', '--tessdata-dir', str(ROOT/'data'),
                        '-l', 'fra', '--psm', '6'], input=buf.getvalue(), capture_output=True, timeout=45)
    if p.returncode:
        raise ValueError("La reconnaissance a échoué. Essayez une capture plus nette.")
    return {'text': p.stdout.decode().strip()}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT/'public'), **kwargs)

    def end_headers(self):
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: http: data: blob:; media-src 'self' https: http:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' https://*.chatgpt.com https://chatgpt.com")
        super().end_headers()

    def respond(self, status, data):
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def receive_share(self):
        # Fallback when Android opens a share before a service worker takes control.
        if self.headers.get_content_type() != 'application/x-www-form-urlencoded':
            return self.respond(415, {'error': 'Format de partage incompatible.'})
        try:
            size = int(self.headers.get('Content-Length', 0))
            if not 0 <= size <= 65536:
                return self.respond(413, {'error': 'Le texte partagé est trop long.'})
            fields = parse_qs(self.rfile.read(size).decode(), max_num_fields=12)
        except ValueError:
            return self.respond(400, {'error': 'Partage illisible.'})
        payload = urlencode({key: fields[key][0] for key in ('title', 'text', 'url') if key in fields})
        self.send_response(303)
        self.send_header('Location', '/#partage?' + payload)
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', '0')
        self.end_headers()

    def do_POST(self):
        if self.path == '/partager':
            return self.receive_share()
        if self.path not in ('/api/import', '/api/ocr'):
            return self.respond(404, {'error': 'Adresse inconnue.'})
        if self.headers.get('X-Mijote') != '1':
            return self.respond(403, {'error': 'Ouvrez cette action depuis Core Memory Meals.'})
        if not SLOTS.acquire(blocking=False):
            return self.respond(429, {'error': 'Import en cours. Réessayez dans un instant.'})
        try:
            size = int(self.headers.get('Content-Length', 0))
            if not 0 < size <= (12_000_000 if self.path.endswith('ocr') else 12000):
                raise ValueError("Taille de fichier ou de lien non prise en charge.")
            body = self.rfile.read(size)
            if self.path.endswith('ocr'):
                result = recognize(body)
            else:
                url = json.loads(body)['url']
                p = urlsplit(url)
                if re.fullmatch(r'(?:www\.)?google\.[a-z.]+', p.hostname or '') and p.path in ('/search', '/'):
                    raise ValueError("Ouvrez la recette dans les résultats Google, puis copiez l’adresse de la page du site.")
                result = parse_page(*fetch(url))
            self.respond(200, result)
        except (ValueError, OSError, KeyError, TypeError, TimeoutError, RecursionError, html.etree.ParserError,
                subprocess.TimeoutExpired, Image.DecompressionBombError) as exc:
            message = str(exc) if type(exc) is ValueError and str(exc).endswith('.') else "Lecture impossible. Essayez une autre image ou collez le texte de la recette."
            self.respond(422, {'error': message})
        finally:
            SLOTS.release()


if __name__ == '__main__':
    ThreadingHTTPServer((os.environ.get('HOST', '0.0.0.0'), int(os.environ.get('PORT', 3000))), Handler).serve_forever()
