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
      const typeId = path.slice(index.length, -1);
      if (typeId) await page.goto(path);
      const cards = page.locator('main .type-card');
      const links = await cards.evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('href'))
      );
      if (!typeId) {
        expect(links).toEqual(paths);
        for (const [i, [id, result]] of Object.entries(results).entries()) {
          await expect(cards.nth(i)).toContainText(result[lang].name);
          await expect(cards.nth(i).locator('img')).toHaveAttribute(
            'src',
            `/walking-types/${id}-feed.png`
          );
        }
      } else {
        const result = Object.values(results)[paths.indexOf(path)];
        await expect(page.locator('h1')).toHaveText(result[lang].name);
        const image = page.locator('main header img');
        await expect(image).toHaveAttribute('src', `/walking-types/${typeId}-feed.png`);
        expect(
          await image.evaluate(async (element: HTMLImageElement) => {
            await element.decode();
            const { width, height } = element.getBoundingClientRect();
            return [element.naturalWidth, element.naturalHeight, width / height];
          })
        ).toEqual([1080, 1350, 1.5]);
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
      const source = lang + '_' + (typeId || 'index');
      await expect(page.locator('main a[data-type-page]')).toHaveAttribute(
        'href',
        home + '?from=' + source + '#quiz'
      );
      await expect(page.locator('main a[href*="utm_campaign=walking_types"]')).toHaveAttribute(
        'href',
        /^https:\/\/tikareta\.luckyretriever\.app\/welcome\?/
      );
    }
    for (const values of [titles, descriptions, images]) expect(values.size).toBe(15);
    await page.locator('main a[data-type-page]').click();
    await expect(page.locator('#quiz')).toBeInViewport();
    await page.locator('#choices button').first().click();
    await expect(page.locator('#step')).toHaveText('Q 1 / 5');
  });
}

test('type links stay within 320px with 150% text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ['/', '/en/', '/types/', '/en/types/marking-king/']) {
    await page.goto(path);
    await page.addStyleTag({ content: 'html {font-size:150%} * {transition:none !important}' });
    await page.evaluate(() => document.fonts.ready);
    const buttons = page.locator('.type-actions .btn');
    await expect(buttons).toHaveCount(2);
    for (const button of await buttons.all()) {
      const box = await button.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(320);
      expect(await button.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
  }
});

test('type attribution survives the quiz, excludes retries and stays out of shares', async ({
  page,
}) => {
  const events: string[] = [];
  await page.route('**/api/type-events', (route) => {
    const headers = route.request().headers();
    events.push(headers['x-type-event'] + ' ' + headers['x-type-page']);
    return route.fulfill({ status: 204 });
  });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'share', {
      value: async ({ url }: ShareData) => {
        document.title = url!;
      },
    })
  );
  await page.goto('/types/explorer/');
  await expect.poll(() => events).toEqual(['view ja_explorer']);
  await expect(page.locator('main a[href*="walking_types"]')).toHaveAttribute(
    'href',
    /utm_content=ja_explorer$/
  );
  await page.locator('[data-type-page]').click();
  const choice = page.locator('#choices button').first();
  for (let i = 0; i < 6; i++) await choice.click();
  await expect(page.locator('#prediction a')).toHaveAttribute(
    'href',
    /utm_campaign=walk_quiz&utm_content=ja_explorer$/
  );
  await page.locator('#share').click();
  expect(await page.title()).toMatch(/\/?\?type=toughness#quiz$/);
  await page.locator('#retry').click();
  await page.goto('/?from=ja_private#quiz');
  await choice.click();
  await expect(page.locator('#prediction a')).not.toHaveAttribute('href', /utm_content/);
  expect(events).toEqual(['view ja_explorer', 'quiz_start ja_explorer']);
});
