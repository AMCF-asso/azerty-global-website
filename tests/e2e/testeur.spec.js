/* Testeur v3 — page /testeur, composant `js/v2/testeur.js`.

   Refonte du 2026-12-08 (Option A OSXP) :
   - 7 micro-défis à la carte sans sondage bloquant ;
   - miroir temps réel contre l’AZERTY traditionnel de Windows ;
   - compteur vécu des habitudes conservées ;
   - clavier virtuel cliquable sur ordinateur ;
   - démonstration tactile interactive 4 gestes sur mobile / tablette ;
   - mode stand (`?stand=1`) avec « Visiteur suivant », « Carte complète » et
     QR code local vers `/download` sur le bilan.

   La plateforme est fixée à Windows dans `beforeEach`, sauf dans le test macOS. */

const fs = require('fs');
const path = require('path');
const { test, expect } = require('../helpers/local-site');

const siteRoot = process.env.TEST_SITE_ROOT || '.';
const table = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), siteRoot, 'tester', 'azerty-global.json'), 'utf8'));

function modificateursDuRang(rang) {
  return { altgr: Boolean(rang & 4), verrmaj: Boolean(rang & 2), maj: Boolean(rang & 1) };
}

function frappeDe(caractere) {
  const trouves = [];
  for (const [code, valeurs] of Object.entries(table.keymap)) {
    if (code.startsWith('Numpad')) continue;
    valeurs.forEach((valeur, rang) => {
      if (valeur === caractere) trouves.push({ code, rang });
    });
  }
  trouves.sort((a, b) => {
    const poids = (rang) => Object.values(modificateursDuRang(rang)).filter(Boolean).length;
    return poids(a.rang) - poids(b.rang) || a.rang - b.rang;
  });
  if (!trouves.length) throw new Error(`Aucune frappe directe pour ${caractere}`);
  return { code: trouves[0].code, ...modificateursDuRang(trouves[0].rang) };
}

async function envoyer(zone, type, { code, key = code, maj = false, verrmaj = false, altgr = false, ctrl = false, alt = false, meta = false, repeat = false }) {
  await zone.evaluate((cible, init) => {
    const evenement = new KeyboardEvent(init.type, {
      key: init.key,
      code: init.code,
      bubbles: true,
      cancelable: true,
      repeat: init.repeat,
      shiftKey: init.maj,
      ctrlKey: init.ctrl,
      altKey: init.alt,
      metaKey: init.meta
    });
    Object.defineProperty(evenement, 'getModifierState', {
      configurable: true,
      value: (nom) => (nom === 'CapsLock' && init.verrmaj) || (nom === 'AltGraph' && init.altgr)
    });
    cible.dispatchEvent(evenement);
  }, { type, code, key, maj, verrmaj, altgr, ctrl, alt, meta, repeat });
}

async function presser(zone, frappe) {
  await envoyer(zone, 'keydown', frappe);
  await envoyer(zone, 'keyup', frappe);
}

async function taperDirect(zone, texte) {
  for (const caractere of Array.from(texte)) {
    await presser(zone, frappeDe(caractere));
  }
}

async function fixerPlateforme(page, plateforme) {
  await page.addInitScript((valeur) => {
    Object.defineProperty(Navigator.prototype, 'platform', { configurable: true, get: () => valeur });
  }, plateforme);
}

async function ouvrir(page, requete = '') {
  await page.goto(`/testeur.html${requete}`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#testeur')).toHaveAttribute('data-ready', 'true');
}

const racine = (page) => page.locator('#testeur');
const zoneFrappe = (page) => page.locator('#tc-frappe');

test.beforeEach(async ({ page }) => {
  await fixerPlateforme(page, 'Win32');
});

test.afterEach(async ({ network }) => {
  expect(network.pageErrors).toEqual([]);
  expect(network.consoleErrors).toEqual([]);
  expect(network.cspViolations).toEqual([]);
  expect(network.externalRequests.filter((r) => r.url !== 'https://cloud.umami.is/script.js')).toEqual([]);
});

test('arrivée : Défi 1 prêt sans sondage bloquant, ruban des 7 défis et halo 1→2 contrasté', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await ouvrir(page);
  await expect(racine(page)).toHaveAttribute('data-ecran', 'parcours');
  await expect(racine(page)).toHaveAttribute('data-vue', 'parcours');
  await expect(page.locator('[data-etape-numero]')).toHaveText('Défi 1 sur 7');
  await expect(page.locator('[data-defi]')).toHaveCount(7);
  await expect(page.locator('[data-defi="majuscules"]')).toHaveAttribute('aria-current', 'step');
  await expect(zoneFrappe(page)).toHaveAttribute('aria-label', 'À écrire : É @ « ». Saisi : rien');

  /* Touche attendue (é) et modificateur attendu (Verr. Maj.) allumés dès l'ouverture. */
  await expect(page.locator('[data-attendue]')).toHaveCount(1);
  await expect(page.locator('[data-mod="verrmaj"]')).toHaveAttribute('data-mod-attendu', '');
  const basClavier = await page.locator('.tc__instrument').evaluate((el) => el.getBoundingClientRect().bottom);
  expect(basClavier).toBeLessThanOrEqual(880);
  expect(await page.evaluate(() => window.AGMesure.journal.length)).toBe(0);
});

test('clavier virtuel cliquable + miroir Windows temps réel + compteur vécu des habitudes', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await ouvrir(page);

  /* Clic Verr. Maj. puis é -> É, Espace -> ' ', puis @ en direct (E00, tout au clic). */
  await page.locator('[data-mod="verrmaj"]').click();
  await page.locator('[data-position="E02"]').click();
  await page.locator('[data-position="A03"]').click();
  await page.locator('[data-mod="verrmaj"]').click();
  await page.locator('[data-position="E00"]').click();

  await expect(zoneFrappe(page)).toHaveAttribute('aria-label', 'À écrire : É @ « ». Saisi : É @');
  await expect(page.locator('[data-miroir]')).toHaveText('2 ²');
  await expect(page.locator('[data-miroir] [data-diff="ecart"]')).toHaveCount(2);
  await expect(page.locator('[data-habitudes]')).toBeVisible();
  await expect(page.locator('[data-habitudes]')).toContainText('1/3 touches identiques');
  await expect(page.locator('[data-habitudes]')).toContainText('2 gains');
});

test('navigation à la carte : réussir le défi 2 révèle « Bilan et télécharger » dès 1 défi fini', async ({ page }) => {
  await ouvrir(page);
  await page.locator('[data-defi="adresses"]').click();
  await expect(page.locator('[data-etape-numero]')).toHaveText('Défi 2 sur 7');
  await expect(zoneFrappe(page)).toHaveAttribute('aria-label', 'À écrire : contact@exemple.fr. Saisi : rien');

  await taperDirect(zoneFrappe(page), 'contact@exemple.fr');
  await expect(page.locator('[data-defi="adresses"]')).toHaveAttribute('data-fait', '');
  await expect(page.locator('[data-miroir]')).toHaveText('contact²exemple;fr');
  await expect(page.locator('[data-habitudes]')).toContainText('touches identiques');
  await expect(page.locator('.tc__lien--bilan')).toBeVisible();

  await page.locator('.tc__lien--bilan').click();
  await expect(racine(page)).toHaveAttribute('data-ecran', 'synthese');
  await expect(page.locator('.tc__instrument')).toBeHidden();
  await expect(page.locator('[data-bilan-habitudes]')).toBeVisible();
  await expect(page.locator('[data-bilan-faits] li')).toHaveCount(1);
  await expect(page.locator('[data-bilan-reste] li')).toHaveCount(6);

  /* Question optionnelle non bloquante sur É dans le bilan. */
  await page.locator('[data-methode-bilan] [data-reponse="copier"]').click();
  await expect(page.locator('[data-methode-reponse]')).toBeVisible();

  /* Cliquer un défi restant dans le bilan y retourne en un clic. */
  await page.locator('[data-bilan-reste] .tc__bilan-essayer').first().click();
  await expect(racine(page)).toHaveAttribute('data-ecran', 'parcours');
  await expect(page.locator('.tc__instrument')).toBeVisible();
});

test('clavier QWERTY (AltRight sans Ctrl), Échap annule une touche morte et note d’arrivée sur ?de=', async ({ page }) => {
  await ouvrir(page, '?de=guillemets');
  await expect(page.locator('[data-defi="documents"]')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('[data-note]')).toBeVisible();

  /* AltRight sans Ctrl (QWERTY-US) écrit « sur KeyZ (touche physique W sur AZERTY). */
  const zone = zoneFrappe(page);
  await envoyer(zone, 'keydown', { code: 'AltRight', key: 'Alt', alt: true });
  await presser(zone, { code: 'KeyZ', key: 'w', alt: true });
  await envoyer(zone, 'keyup', { code: 'AltRight', key: 'Alt', alt: false });
  await expect(zone).toHaveAttribute('aria-label', /Saisi : «$/);
  await expect(page.locator('[data-note]')).toBeHidden();

  /* Touche morte puis Échap sur le défi langues (í ã). */
  await page.locator('[data-defi="langues"]').click();
  await presser(zone, { code: 'Quote', key: 'Dead' });
  await presser(zone, { code: 'Escape', key: 'Escape' });
  await expect(page.locator('[data-annonce]')).toContainText('annulée');
});

test('macOS : démarrage intelligent sur le défi « . et @ » et libellé Option', async ({ page }) => {
  await fixerPlateforme(page, 'MacIntel');
  await ouvrir(page);
  await expect(page.locator('[data-defi="adresses"]')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('[data-mod="altgr"] .clavier__libelle')).toHaveText('Option');
});

test('mode stand (?stand=1) : barre Stand A16, carte complète, QR /download et « Visiteur suivant »', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await ouvrir(page, '?stand=1');
  await expect(racine(page)).toHaveAttribute('data-stand', 'true');
  await expect(page.locator('[data-stand-barre]')).toBeVisible();

  /* Carte complète depuis la barre stand. */
  const avant = await page.locator('#testeur .clavier__glyphe[data-slot="altgr"]').count();
  await page.locator('[data-action="stand-complet"]').click();
  await expect(page.locator('[data-action="stand-complet"]')).toHaveAttribute('aria-pressed', 'true');
  const apres = await page.locator('#testeur .clavier__glyphe[data-slot="altgr"]').count();
  expect(apres).toBeGreaterThan(avant + 10);

  /* Raccourci Bilan + QR /download chargé. */
  await page.locator('[data-stand-barre] [data-action="voir-bilan"]').click();
  await expect(racine(page)).toHaveAttribute('data-ecran', 'synthese');
  await expect(page.locator('[data-stand-qr]')).toBeVisible();
  const qrCharge = await page.locator('[data-stand-qr] img').evaluate((img) => img.complete && img.naturalWidth > 0);
  expect(qrCharge).toBe(true);

  /* Visiteur suivant remet tout à zéro en 1 clic. */
  await page.locator('[data-action="visiteur-suivant"]').click();
  await expect(racine(page)).toHaveAttribute('data-ecran', 'parcours');
  await expect(page.locator('[data-defi][data-fait]')).toHaveCount(0);
  await expect(page.locator('[data-note]')).toBeVisible();
});

test('mobile / tactile : démonstration interactive 4 gestes + recherche visible sans mur bloquant', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const original = window.matchMedia.bind(window);
    window.matchMedia = (req) => (req === '(hover: none) and (pointer: coarse)'
      ? { matches: true, media: req, addEventListener() {}, removeEventListener() {} }
      : original(req));
  });
  await ouvrir(page);
  await expect(page.locator('[data-tactile-demo]')).toBeVisible();
  await expect(page.locator('[data-tactile-compteur]')).toHaveText('0 sur 4');

  /* Geste 1 : Verr. Maj. puis é -> É vs Windows 2. */
  await page.locator('[data-tactile-index="0"]').click();
  await page.locator('[data-tactile-index="1"]').click();
  await expect(page.locator('[data-tactile-compteur]')).toHaveText('1 sur 4');
  await expect(page.locator('[data-tactile-global]')).toContainText('É');
  await expect(page.locator('[data-tactile-windows]')).toContainText('2');

  /* Recherche de caractère accessible juste dessous sans débordement horizontal. */
  await expect(page.locator('[data-montage="recherche"]')).toBeVisible();
  const deborde = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(deborde).toBe(false);
});

for (const [largeur, hauteur] of [[1440, 900], [1366, 641], [1280, 620], [820, 700]]) {
  test(`géométrie ${largeur} × ${hauteur} : clavier entier visible sans défilement ni débordement`, async ({ page }) => {
    await page.setViewportSize({ width: largeur, height: hauteur });
    await ouvrir(page);
    const m = await page.evaluate(() => {
      const kbd = document.querySelector('#testeur .clavier').getBoundingClientRect();
      const altgr = document.querySelector('[data-mod="altgr"]').getBoundingClientRect();
      return {
        scrollY: Math.round(window.scrollY),
        kbdBottom: Math.round(kbd.bottom),
        altgrBottom: Math.round(altgr.bottom),
        overflowX: document.documentElement.scrollWidth > window.innerWidth
      };
    });
    expect(m.scrollY).toBe(0);
    expect(m.overflowX).toBe(false);
    expect(m.kbdBottom, `${largeur}x${hauteur} bas clavier`).toBeLessThanOrEqual(hauteur - 4);
    expect(m.altgrBottom, `${largeur}x${hauteur} bas AltGr`).toBeLessThanOrEqual(hauteur - 4);
  });
}
