import { expect, test } from '@playwright/test';

import { results } from '../src/data/quiz';

test.use({ viewport: { width: 360, height: 740 } });

for (const lang of ['ja', 'en'] as const) {
  test(`all walking types, related links and metadata (${lang})`, async ({ page, request }) => {
    test.slow();
    const home = lang === 'ja' ? '/' : '/en/';
    const index = home + 'types/';
    const site = 'https://tikareta-home.luckyretriever.app';
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    expect(sitemap).not.toContain('/share');
    const paths = Object.keys(results).map((id) => index + id + '/');
    expect(paths).toHaveLength(14);
    const titles = new Set();
    const descriptions = new Set();
    const images = new Set();
    await page.goto(home);
    await page.locator(`#types a[href="${index}"]`).click();
    for (const path of [index, ...paths]) {
      if (path !== index) await page.goto(path);
      const cards = page.locator('main .type-card');
      const links = await cards.evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('href'))
      );
      if (path === index) {
        expect(links).toEqual(paths);
        for (const [i, result] of Object.values(results).entries()) {
          await expect(cards.nth(i)).toContainText(result[lang].name);
        }
      } else {
        const result = Object.values(results)[paths.indexOf(path)];
        await expect(page.locator('h1')).toHaveText(result[lang].name);
        await expect(page.locator('main section p')).toHaveCount(2);
        expect(links).toHaveLength(2);
        expect(new Set(links).size).toBe(2);
        for (const link of links) {
          expect(paths).toContain(link);
          expect(link).not.toBe(path);
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true
      );
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', site + path);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', site + path);
      expect(sitemap).toContain('<loc>' + site + path + '</loc>');
      titles.add(await page.title());
      descriptions.add(await page.locator('meta[name=description]').getAttribute('content'));
      const image = new URL(
        (await page.locator('meta[property="og:image"]').getAttribute('content'))!
      );
      expect((await request.get(image.pathname)).headers()['content-type']).toContain('image/png');
      images.add(image.href);
      await expect(page.locator(`main a[href="${home}#quiz"]`)).toBeVisible();
      await expect(page.locator('main a[href*="utm_campaign=walking_types"]')).toHaveAttribute(
        'href',
        /^https:\/\/tikareta\.luckyretriever\.app\/welcome\?/
      );
    }
    for (const values of [titles, descriptions, images]) expect(values.size).toBe(15);
    await page.locator(`main a[href="${home}#quiz"]`).click();
    await expect(page.locator('#quiz')).toBeInViewport();
    await page.locator('#choices button').first().click();
    await expect(page.locator('#step')).toHaveText('Q 1 / 5');
  });
}
