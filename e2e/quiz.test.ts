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
  await expect(quiz.getByText(/共有された予想結果/)).toBeVisible();
  await quiz.getByText('うちの子も診断する').click();
  for (let i = 0; i < 4; i++) await first.click();
  await quiz.getByText('いつもの場所に印を残す').click();
  await expect(quiz.locator('h3')).toHaveText('朝日ダッシャー');
  await expect(quiz.getByText('もう一度診断する')).toBeVisible();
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
  expect(await page.title()).toContain('Shared walking type prediction: Super Sniffer');
  expect(await page.title()).not.toContain('secret');
  await quiz.getByText('Take the quiz for my dog').click();
  await expect(page).toHaveURL(/\/en\/\?private=secret#quiz$/);
});

test('invalid IDs do not count as shared views and backing up does not duplicate events', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const events: string[] = [];
    window.addEventListener('tikareta:quiz', (event) => {
      events.push((event as CustomEvent).detail);
      document.documentElement.dataset.events = events.join(',');
    });
  });
  await page.goto('/?type=constructor#quiz');
  const quiz = page.locator('#quiz');
  await quiz.getByText('簡易診断を始める').click();
  const first = quiz.locator('#choices button').first();
  await first.click();
  await quiz.getByText('前の質問に戻る').click();
  for (let i = 0; i < 5; i++) await first.click();
  await quiz.getByText('もう一度診断する').click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-events',
    'quiz_start,quiz_complete,quiz_start'
  );
});

test('cancel leaves clipboard alone and failed copying offers a clean manual link', async ({
  page,
}) => {
  await page.addInitScript(() => {
    let cancelled = false;
    Object.defineProperty(navigator, 'share', {
      value: async () => {
        if (cancelled) throw new DOMException('Unavailable', 'NotAllowedError');
        cancelled = true;
        throw new DOMException('Cancelled', 'AbortError');
      },
    });
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          document.documentElement.dataset.copied = 'attempted';
          throw new Error('Denied');
        },
      },
    });
  });
  await page.goto('/?type=explorer&private=secret#quiz');
  const quiz = page.locator('#quiz');
  await quiz.getByText('結果を共有').click();
  await expect(quiz.getByRole('status')).toBeEmpty();
  expect(await page.locator('html').getAttribute('data-copied')).toBeNull();
  await quiz.getByText('結果を共有').click();
  await expect(quiz.getByRole('status')).toHaveText(
    '共有されたおさんぽタイプ予想は「お鼻の名探偵」です ' +
      new URL('/?type=explorer#quiz', page.url()).href
  );
});
