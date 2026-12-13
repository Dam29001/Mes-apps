"""Rejouer les données de partage Android dans Chromium, serveur Mijote lancé."""
import os
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright

BASE = os.getenv('MIJOTE_URL', 'http://localhost:3000')
SITE = 'https://www.bbcgoodfood.com/recipes/easy-pancakes'
INSTAGRAM = 'https://www.instagram.com/p/mijote_recette_indisponible/'


def share(page, target, **values):
    """Navigation POST construite à partir du manifeste comme le ferait le système."""
    page.evaluate("""({target, values}) => {
        const form = document.createElement('form');
        form.action = target.action;
        form.method = target.method;
        form.enctype = target.enctype;
        for (const [key,value] of Object.entries(values)) {
            const input = document.createElement('textarea');
            input.name = target.params[key]; input.value = value;
            form.append(input);
        }
        document.body.append(form); form.submit();
    }""", {'target': target, 'values': values})


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
        for worker in ('block', 'allow'):
            context = browser.new_context(is_mobile=True, has_touch=True, locale='fr-FR',
                                          viewport={'width': 412, 'height': 915}, service_workers=worker)
            page = context.new_page()
            page.goto(BASE)
            target = page.evaluate("fetch('/manifest.webmanifest').then(r=>r.json()).then(m=>m.share_target)")
            target['action'] = urljoin(BASE, target['action'])
            if worker == 'allow':
                page.evaluate("""async () => {
                    await navigator.serviceWorker.ready;
                    if (!navigator.serviceWorker.controller) await new Promise(resolve =>
                        navigator.serviceWorker.addEventListener('controllerchange', resolve, {once:true}));
                }""")

            share(page, target, title='Pancakes', url=SITE)
            expect(page.locator('[name=title]')).to_have_value('Easy pancakes', timeout=65000)
            expect(page.locator('[name=url]')).to_have_value(SITE)
            assert 'partage?' not in page.url
            assert page.evaluate("localStorage.getItem('mijote.carnet.v1')") is None

            share(page, target, text='Galettes\nIngrédients :\n1/2 courgette\n' + INSTAGRAM)
            expect(page.get_by_role('button', name='Importer des captures')).to_be_visible(timeout=65000)
            page.get_by_role('button', name='Coller la légende').click()
            expect(page.locator('#pasted')).to_have_value('Galettes\nIngrédients :\n1/2 courgette')
            page.get_by_role('button', name='Extraire la recette').click()
            expect(page.locator('[name=url]')).to_have_value(INSTAGRAM)

            if worker == 'allow':
                context.set_offline(True)
            share(page, target, title='Soupe', text='Ingrédients :\n2 carottes')
            expect(page.locator('[name=title]')).to_have_value('Soupe')
            expect(page.locator('[name=ingredients]')).to_have_value('2 carottes')
            page.get_by_role('button', name='Enregistrer la recette').click()
            page.reload()
            expect(page.locator('h1')).to_have_text('Soupe')
            assert len(page.evaluate("JSON.parse(localStorage.getItem('mijote.carnet.v1'))")) == 7
            context.close()
            print('OK · partage de lien, Instagram avec légende et texte seul · service worker ' + worker, flush=True)
        browser.close()


if __name__ == '__main__':
    run()
