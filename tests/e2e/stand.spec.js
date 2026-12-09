const fs = require('node:fs');
const { test, expect } = require('../helpers/local-site');
const AxeBuilder = require('@axe-core/playwright').default;

function assertClean(network) {
  expect(network.pageErrors, 'Uncaught page errors').toEqual([]);
  expect(network.cspViolations, 'Production CSP violations').toEqual([]);
  expect(network.consoleErrors, 'Console errors').toEqual([]);
}

test.describe('Page /stand — mobile compact 360x740', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, acceptDownloads: true });

  test('1er écran complet, 0 cible < 44 px, preuve 3 modes, .ics, onglets et axe-core', async ({ page, network }) => {
    await page.goto('/stand.html', { waitUntil: 'networkidle' });

    const layout = await page.evaluate(() => {
      const cta = document.querySelector('.stand-actions--mobile [data-stand-partage]');
      const ctaRect = cta.getBoundingClientRect();
      const small = [];
      document.querySelectorAll('a, button').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0 || el.classList.contains('lien-evitement')) return;
        if (r.width < 44 || r.height < 44) {
          small.push({ text: (el.textContent || '').trim(), w: Math.round(r.width), h: Math.round(r.height) });
        }
      });
      return {
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
        ctaBottom: Math.round(ctaRect.bottom),
        small,
      };
    });
    expect(layout.overflowX).toBe(false);
    expect(layout.ctaBottom).toBeLessThanOrEqual(740);
    expect(layout.small).toEqual([]);

    await page.click('[data-preuve-mode="fr"]');
    await expect(page.locator('[data-preuve-apres]')).toContainText('vœu');
    await page.click('[data-preuve-mode="code"]');
    await expect(page.locator('[data-preuve-apres]')).toContainText('{ }');
    await page.click('[data-preuve-mode="maj"]');
    await expect(page.locator('[data-preuve-apres]')).toContainText('ÇA GÈLE DÉJÀ');

    const dlPromise = page.waitForEvent('download');
    await page.click('.stand-actions--mobile [data-stand-ics]');
    const dl = await dlPromise;
    expect(dl.suggestedFilename()).toBe('installer-azerty-global.ics');
    const dlPath = await dl.path();
    const ics = fs.readFileSync(dlPath, 'utf8');
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('https://azerty.global/download');

    await page.click('[data-stand-onglet="dsi"]');
    await expect(page.locator('#panneau-dsi')).toBeVisible();
    await expect(page.locator('#panneau-perso')).toBeHidden();

    await page.click('[data-stand-onglet="contact"]');
    await expect(page.locator('#panneau-contact')).toBeVisible();
    await expect(page.locator('#panneau-contact a[href*="linkedin.com/in/antoine-olivier-ai"]')).toBeVisible();
    const imgBox = await page.locator('.stand-auteur__portrait img').boundingBox();
    expect(Math.round(imgBox.width)).toBe(64);
    expect(Math.round(imgBox.height)).toBe(64);

    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations).toEqual([]);
    assertClean(network);
  });
});

test.describe('Page /stand — tablette 768x1024', () => {
  test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true });

  test('encart QR collègue visible et 0 débordement', async ({ page, network }) => {
    await page.goto('/stand.html', { waitUntil: 'networkidle' });
    const overflowX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflowX).toBe(false);
    await expect(page.locator('.stand-partage-bureau')).toBeVisible();
    assertClean(network);
  });
});

test.describe('Page /stand — ordinateur 1440x900', () => {
  test.use({ viewport: { width: 1440, height: 900 }, hasTouch: false });

  test('CTA inversé vers /download, grille 2 colonnes et axe-core', async ({ page, network }) => {
    await page.goto('/stand.html', { waitUntil: 'networkidle' });
    await expect(page.locator('.stand-actions--bureau a[href="/download"]')).toBeVisible();
    await expect(page.locator('.stand-actions--mobile')).toBeHidden();
    await expect(page.locator('.stand-partage-bureau')).toBeVisible();

    const ongletsBox = await page.locator('.stand-onglets').boundingBox();
    expect(ongletsBox.y).toBeLessThan(200);
    expect(ongletsBox.x).toBeGreaterThan(600);

    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations).toEqual([]);
    assertClean(network);
  });
});
