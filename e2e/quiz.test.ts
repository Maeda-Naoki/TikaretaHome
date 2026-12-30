import { test, expect } from '@playwright/test';
test.use({ viewport: { width: 360, height: 740 } });
test('change answers, share only the result and restart on mobile', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: async (data: ShareData) => {
        document.title = data.url!;
      },
    });
  });
  await page.goto('/?private=secret');
  const quiz = page.locator('#quiz');
  const first = quiz.locator('#choices button').first();
  await first.click();
  await quiz.getByText('夕暮れの静かな時間').click();
  await quiz.getByText('前の質問に戻る').click();
  for (let i = 0; i < 5; i++) await first.click();
  await expect(quiz.locator('h3')).toHaveText('無限スタミナモンスター');
  await expect(quiz.locator('a')).toHaveAttribute('href', /utm_campaign=walk_quiz/);
  await quiz.getByText('結果を共有').click();
  expect(await page.title()).toBe(new URL('/?type=toughness#quiz', page.url()).href);
  await page.goto(await page.title());
  await expect(quiz.locator('h3')).toHaveText('無限スタミナモンスター');
  await quiz.getByText('もう一度診断する').click();
  for (let i = 0; i < 4; i++) await first.click();
  await quiz.getByText('いつもの場所に印を残す').click();
  await expect(quiz.locator('h3')).toHaveText('ご近所マーキング王');
});

test('English shared result can be copied without native sharing', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined });
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          document.title = text;
        },
      },
    });
  });
  await page.goto('/en/?type=explorer&private=secret#quiz');
  const quiz = page.locator('#quiz');
  await expect(quiz.locator('h3')).toHaveText('Super Sniffer');
  await quiz.getByText('Share result').click();
  await expect(quiz.getByRole('status')).toHaveText('Copied result and link');
  expect(await page.title()).toContain(new URL('/en/?type=explorer#quiz', page.url()).href);
  await quiz.getByText('Try again').click();
  await expect(page).toHaveURL(/\/en\/#quiz$/);
});
