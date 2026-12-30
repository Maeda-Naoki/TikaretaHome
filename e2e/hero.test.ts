import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 320, height: 568 } });

for (const [path, quizLabel, recordLabel] of [
  ['/', 'おさんぽタイプを予想する', '無料で散歩を記録する'],
  ['/en/', 'Predict My Dog’s Walking Type', 'Log Walks for Free'],
]) {
  test(`record link stays in place while the quiz loads on ${path}`, async ({ page }) => {
    const gate = Promise.withResolvers<void>();
    await page.route('**/WalkQuiz*.js', async (route) => {
      await gate.promise;
      await route.continue();
    });
    await page.goto(path, { waitUntil: 'commit' });
    const record = page.locator('.hero-cta a');
    const quiz = page.locator('#hero-quiz');
    await expect(record).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect(quiz).toBeHidden();
    const before = await record.boundingBox();
    gate.resolve();
    await expect(quiz).toBeVisible();
    expect(await record.boundingBox()).toEqual(before);
  });

  test(`mobile hero actions work by keyboard on ${path}`, async ({ page, context }) => {
    await context.route('https://tikareta.luckyretriever.app/**', (route) =>
      route.fulfill({ body: 'welcome' })
    );
    await page.addInitScript(() => {
      window.addEventListener('tikareta:hero', (event) => {
        document.documentElement.dataset.action = (event as CustomEvent).detail;
      });
    });
    await page.goto(path + '?utm_source=unknown&private=secret');
    const hero = page.locator('#hero');
    const quiz = hero.getByRole('button', { name: quizLabel });
    const record = hero.getByRole('link', { name: recordLabel });
    await expect(quiz).toBeInViewport({ ratio: 1 });
    await expect(record).toBeInViewport({ ratio: 1 });

    await quiz.focus();
    await page.keyboard.press('Tab');
    await expect(record).toBeFocused();
    const popup = page.waitForEvent('popup');
    await page.keyboard.press('Enter');
    const app = await popup;
    await expect(app).toHaveURL(
      'https://tikareta.luckyretriever.app/welcome?utm_source=tikaretahome&utm_medium=referral&utm_campaign=hero_record'
    );
    await app.close();
    await expect(page.locator('html')).toHaveAttribute('data-action', 'record_click');
    await page.keyboard.press('Shift+Tab');
    await expect(quiz).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-action', 'quiz_click');
    await expect(page.locator('#step')).toHaveText('Q 1 / 5');
    await expect(page.locator('#prompt')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#choices button').first()).toBeFocused();
  });
}

test('only the record link is offered when the quiz cannot initialize', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/');
  await expect(page.locator('#hero-quiz')).toBeHidden();
  await expect(page.locator('.hero-cta a')).toBeVisible();
  await page.close();
});

test('returning via the hero resumes the quiz without counting another start', async ({ page }) => {
  await page.addInitScript(() => {
    let starts = 0;
    window.addEventListener('tikareta:quiz', (event) => {
      if ((event as CustomEvent).detail === 'quiz_start') {
        document.documentElement.dataset.starts = String(++starts);
      }
    });
  });
  await page.goto('/');
  const heroQuiz = page.locator('#hero-quiz');
  await heroQuiz.click();
  await page.locator('#choices button').first().click();
  await expect(page.locator('#step')).toHaveText('Q 2 / 5');
  await heroQuiz.click();
  await expect(page.locator('#step')).toHaveText('Q 2 / 5');
  await expect(page.locator('#prompt')).toBeFocused();
  await expect(page.locator('html')).toHaveAttribute('data-starts', '1');
  for (let i = 0; i < 4; i++) await page.locator('#choices button').first().click();
  await expect(page.locator('#prompt')).toHaveText('無限スタミナモンスター');
  await heroQuiz.click();
  await expect(page.locator('#step')).toHaveText('Q 1 / 5');
  await expect(page.locator('html')).toHaveAttribute('data-starts', '2');
});
