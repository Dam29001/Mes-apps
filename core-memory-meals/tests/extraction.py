"""Vérifie les formats de pages qui peuvent varier selon les éditeurs."""
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from server import parse_page


class Formats(unittest.TestCase):
    def test_microdata(self):
        recipe = parse_page(b'<article itemscope itemtype="https://schema.org/Recipe"><h1 itemprop="name">Soupe</h1><li itemprop="recipeIngredient">2 carottes</li><div itemprop="recipeInstructions"><ol><li>Couper.</li><li>Cuire.</li></ol></div><time itemprop="cookTime" datetime="PT20M"></time></article>', 'https://example.org/soupe')
        self.assertEqual(recipe['kind'], 'recipe')
        self.assertEqual(recipe['ingredients'], ['2 carottes'])
        self.assertEqual(recipe['steps'], ['Couper.', 'Cuire.'])
        self.assertEqual(recipe['cook'], '20 min')
        self.assertEqual(recipe['prep'], '')

    def test_readable(self):
        recipe = parse_page(b'<main><h1>Soupe</h1><h2>Ingredients</h2><ul><li>250 g de carottes</li></ul><h2>Instructions</h2><p>Couper.</p></main><footer>Autre texte</footer>', 'https://example.org/soupe')
        self.assertEqual(recipe['kind'], 'text')
        self.assertEqual(recipe['text'].splitlines(), ['Soupe', 'Ingredients', '250 g de carottes', 'Instructions', 'Couper.'])

    def test_recipe_media_and_editorial_exclusion(self):
        graph = {'@graph': [
            {'@type': 'Recipe', 'name': 'Tarte', 'recipeIngredient': ['1 pâte'],
             'recipeInstructions': [{'@type': 'HowToStep', 'text': 'Cuire 20 min à 180 °C.', 'image': '/etape.jpg'}],
             'image': [{'url': '/tarte.jpg'}, '/tarte.jpg'], 'video': {'@id': '#film'}},
            {'@id': '#film', '@type': 'VideoObject', 'contentUrl': '/film.mp4'}]}
        page = '<html><head><meta charset="utf-8"><script type="application/ld+json">' + json.dumps(graph) + '</script></head><body><article>Mon histoire de vacances.</article></body></html>'
        r = parse_page(page.encode(), 'https://example.org/tarte')
        self.assertEqual(r['ingredients'], ['1 pâte'])
        self.assertEqual(r['steps'], ['Cuire 20 min à 180 °C.'])
        self.assertEqual(r['photo'], 'https://example.org/tarte.jpg')
        self.assertEqual(r['photos'], ['https://example.org/etape.jpg'])
        self.assertEqual(r['video'], 'https://example.org/film.mp4')
        self.assertTrue(r['videoDirect'])
        self.assertNotIn('vacances', str(r))

    def test_article_without_schema(self):
        page = """<html><head><meta charset="utf-8"></head><body><article>
        <header><h1>Galettes</h1></header><p>Chaque été, je cuisine cette recette en famille.</p>
        <section><h2>Ingrédients</h2><ul><li>1/2 courgette</li><li>Sel au goût</li></ul></section>
        <section><h2>Préparation</h2><ol><li>Râper la courgette.</li><li>Cuire 5 minutes.</li></ol>
        <p>Cette recette me rappelle les vacances.</p></section>
        <h2>Commentaires</h2><p>Ajouter du fromage la prochaine fois !</p>
        <figure><img src="/galettes.jpg"></figure><video><source src="/cuisson.mp4"></video>
        </article></body></html>"""
        r = parse_page(page.encode(), 'https://example.org/galettes')
        self.assertEqual(r['text'].splitlines(), ['Galettes', 'Ingredients', '1/2 courgette', 'Sel au goût',
                                                  'Instructions', 'Râper la courgette.', 'Cuire 5 minutes.'])
        self.assertEqual(r['photo'], 'https://example.org/galettes.jpg')
        self.assertEqual(r['video'], 'https://example.org/cuisson.mp4')

    def test_hosted_video(self):
        page = b'<meta property="og:video" content="https://player.example.org/42"><main><h1>Soupe</h1><h2>Ingredients</h2><p>100 g de carottes</p></main>'
        r = parse_page(page, 'https://example.org/soupe')
        self.assertEqual(r['video'], 'https://player.example.org/42')
        self.assertFalse(r['videoDirect'])

    def test_instagram_login(self):
        with self.assertRaisesRegex(ValueError, 'connexion'):
            parse_page(b'<main>Log in</main>', 'https://www.instagram.com/accounts/login/')


if __name__ == '__main__':
    unittest.main()
