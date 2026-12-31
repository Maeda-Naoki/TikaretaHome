import { expect, test } from '@playwright/test';

for (const [query, expected] of [
  ['type=explorer', 'utm_source=share&utm_medium=social&utm_campaign=quiz'],
  [
    'utm_source=store&utm_medium=qr&utm_campaign=store_visit',
    'utm_source=store&utm_medium=qr&utm_campaign=store_visit',
  ],
  [
    'utm_source=instagram&utm_medium=social&utm_campaign=walking_types',
    'utm_source=instagram&utm_medium=social&utm_campaign=walking_types',
  ],
]) {
  test('only forwards the approved entry across pages: ' + query, async ({ page }) => {
    await page.goto('/?' + query + '&private=secret&utm_content=secret');
    for (const path of ['/', '/en/pricing/']) {
      if (path !== '/') await page.goto(path);
      const links = page
        .locator('a[href^="https://tikareta.luckyretriever.app/"]')
        .and(page.locator('a[href*="/welcome"],a[href*="/auth/login"]'));
      await expect(links).not.toHaveCount(0);
      for (const link of await links.all()) {
        expect(new URL((await link.getAttribute('href'))!).search).toBe('?' + expected);
      }
    }
  });
}

test('ambiguous tags keep each default CTA, including login', async ({ page }) => {
  await page.goto(
    '/?utm_source=store&utm_source=x&utm_medium=qr&utm_campaign=store_visit&private=secret'
  );
  const urls = await page
    .locator('a[href^="https://tikareta.luckyretriever.app/"]')
    .evaluateAll((links) =>
      links
        .map((link) => new URL((link as HTMLAnchorElement).href))
        .filter((url) => ['/welcome', '/auth/login'].includes(url.pathname))
        .map((url) => url.search)
    );
  expect(urls.length).toBeGreaterThan(5);
  for (const query of urls)
    expect(query).toMatch(/^\?utm_source=tikaretahome&utm_medium=referral&utm_campaign=[a-z_]+$/);
});

test('privacy signal clears the saved channel and removes tags', async ({ page }) => {
  await page.goto('/?type=explorer');
  await page.addInitScript(() => Object.defineProperty(navigator, 'doNotTrack', { value: '1' }));
  await page.goto('/?from=ja_explorer');
  await expect(page.locator('#prediction a')).toHaveAttribute(
    'href',
    'https://tikareta.luckyretriever.app/welcome'
  );
  expect(await page.evaluate(() => sessionStorage.getItem('tikareta-entry'))).toBeNull();
});
