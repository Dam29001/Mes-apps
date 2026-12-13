"""Parcours mobiles sur un serveur Mijote lancé. Aucune clé et aucun mock réseau."""
import json
import os
import tempfile
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = os.getenv('MIJOTE_URL', 'http://localhost:3000')
SITE = 'https://www.bbcgoodfood.com/recipes/easy-pancakes'
INSTAGRAM = 'https://www.instagram.com/p/mijote_recette_indisponible/'
GOOGLE = 'https://www.google.fr/search?q=galettes'


def run():
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
        context = browser.new_context(viewport={'width': 412, 'height': 915}, is_mobile=True,
                                      has_touch=True, device_scale_factor=2.625, locale='fr-FR')
        page = context.new_page()
        page.set_default_timeout(15000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))

        def button(name):
            return page.get_by_role('button', name=name, exact=True)

        def nav(name):
            button('Ouvrir le menu').click()
            page.locator('aside').get_by_role('button', name=name, exact=True).click()

        def start():
            nav('Mes recettes')
            button('Importer une recette').first.click()

        def save():
            button('Enregistrer la recette').click()
            expect(button('Modifier')).to_be_visible()

        def no_overflow():
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

        page.goto(BASE)
        expect(page.locator('.card')).to_have_count(6)
        no_overflow()
        start()
        page.locator('#link').fill(SITE)
        button('Extraire la recette').click()
        expect(page.locator('[name=title]')).to_have_value('Easy pancakes', timeout=60000)
        assert len(page.locator('[name=ingredients]').input_value().splitlines()) == 6
        assert len(page.locator('[name=steps]').input_value().splitlines()) == 5
        expect(page.locator('[name=prep]')).to_have_value('10 min')
        expect(page.locator('[name=cook]')).to_have_value('20 min')
        expect(page.locator('[name=photo]')).not_to_have_value('')
        expect(page.locator('[name=url]')).to_have_value(SITE)
        save()
        print('OK · page Recipe en ligne, ingrédients, étapes, temps, photo et lien', flush=True)

        start()
        page.locator('#link').fill(INSTAGRAM)
        button('Extraire la recette').click()
        expect(button('Importer des captures')).to_be_visible(timeout=60000)
        expect(button('Coller la légende')).to_be_visible()
        button('Importer des captures').click()
        expect(page.locator('.origin')).to_contain_text(INSTAGRAM)

        # Deux vraies images matricielles de texte, fabriquées dans Chromium puis
        # remises au sélecteur de fichiers et traitées par le moteur Tesseract.
        fixture = context.new_page()
        texts = ['Galettes de courgette\nPour 2 personnes\nIngrédients :\n1/2 courgette\n1,5 g de cumin\nSel au goût',
                 'Préparation :\nRâper la courgette.\nCuire à la poêle 5 minutes.']
        paths = []
        for i, text in enumerate(texts):
            fixture.set_content('<meta charset="utf-8"><div style="width:370px;padding:20px;font:23px/1.65 Arial;color:#171813;background:#fff;white-space:pre-wrap">'+text+'</div>')
            path = str(Path(tmp)/f'capture-{i+1}.png')
            fixture.locator('div').screenshot(path=path)
            paths.append(path)
        fixture.close()
        page.locator('#images').set_input_files(paths[::-1])
        button('Monter l’image 2').click()
        assert 'capture-1.png' in page.locator('.files li').first.inner_text()
        button('Extraire la recette').click()
        expect(page.locator('[name=title]')).to_have_value('Galettes de courgette', timeout=90000)
        raw = page.locator('[name=notes]').input_value()
        assert raw.index('courgette') < raw.index('poêle'), raw
        assert '5 minutes' in page.locator('[name=steps]').input_value()
        expect(page.locator('[name=url]')).to_have_value(INSTAGRAM)
        expect(page.locator('[data-warn=steps]')).to_contain_text('OCR')
        page.locator('[name=title]').fill('Galettes de courgette au cumin')
        page.locator('[name=ingredients]').fill('1/2 courgette\n1,5 g de cumin\n1 1/2 c. à soupe de farine\nSel au goût')
        page.locator('[name=servings]').fill('2')
        save()
        no_overflow()
        print('OK · Instagram inaccessible, repli, OCR français de deux captures réordonnées et correction', flush=True)
        for _ in range(2):
            button('Augmenter les portions').click()
        for line in ['1 courgette', '3 g de cumin', '3 c. à soupe de farine', 'Sel au goût']:
            expect(page.locator('.inglist')).to_contain_text(line)
        for _ in range(2):
            button('Diminuer les portions').click()
        expect(page.locator('.inglist')).to_contain_text('1/2 courgette')
        button('Mode cuisine').click()
        expect(page.locator('.cookpanel')).to_contain_text('ÉTAPE 1 SUR 2')
        button('Suivant').click()
        expect(page.locator('.cookpanel')).to_contain_text('ÉTAPE 2 SUR 2')
        button('Précédent').click()
        button('Quitter le mode cuisine').click()
        page.reload()
        expect(page.locator('h1')).to_have_text('Galettes de courgette au cumin')
        print('OK · portions 2 → 4 → 2, fractions, décimales, quantité qualitative, mode cuisine et rechargement', flush=True)

        start()
        page.locator('#link').fill(GOOGLE)
        button('Extraire la recette').click()
        expect(page.locator('.alert')).to_contain_text('résultats Google')
        button('Coller la légende').click()
        page.locator('#pasted').fill('Mes galettes du dimanche\nIngrédients :\n125 g de farine')
        button('Extraire la recette').click()
        expect(page.locator('[name=url]')).to_have_value(GOOGLE)
        expect(page.locator('[name=steps]')).to_have_value('')
        expect(page.locator('[data-warn=steps]')).to_have_text('Non renseigné')
        save()
        nav('Mes recettes')
        page.locator('#search').fill('cumin')
        expect(page.locator('.card')).to_have_count(1)
        page.locator('.heart').click()
        nav('Mes favoris')
        expect(page.locator('.card')).to_have_count(1)
        nav('Mes recettes')
        button('Four').click()
        expect(page.locator('.card')).to_have_count(3)
        expect(page.get_by_role('heading', name='Easy pancakes')).to_be_visible()
        print('OK · Google, repli texte, fiche incomplète, recherche, favoris et filtres', flush=True)

        nav('Sauvegardes')
        with page.expect_download() as down:
            button('Exporter la sauvegarde').click()
        backup = str(Path(tmp)/'carnet.json')
        down.value.save_as(backup)
        original=json.loads(Path(backup).read_text())
        assert len(original['recipes']) == 9
        empty=str(Path(tmp)/'vide.json')
        Path(empty).write_text(json.dumps({**original,'recipes':[]}))
        page.locator('#restore').set_input_files(empty)
        button('Confirmer la restauration').click()
        expect(page.locator('.empty')).to_contain_text('Votre carnet est prêt')
        page.reload()
        expect(page.locator('.empty')).to_be_visible()
        nav('Sauvegardes')
        page.locator('#restore').set_input_files(backup)
        button('Confirmer la restauration').click()
        expect(page.locator('.card')).to_have_count(9)
        page.reload()
        assert page.evaluate("JSON.parse(localStorage.getItem('mijote.carnet.v1'))")==original['recipes']
        page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
        context.set_offline(True)
        page.reload(wait_until='domcontentloaded')
        expect(page.locator('.card')).to_have_count(9)
        start()
        button('Texte').click()
        page.locator('#pasted').fill('Soupe hors ligne\nIngrédients :\n1 courgette')
        button('Extraire la recette').click()
        save()
        print('OK · export, bibliothèque vide, restauration exacte, lecture et import texte hors ligne', flush=True)
        assert not errors, errors
        browser.close()


if __name__=='__main__':
    run()
