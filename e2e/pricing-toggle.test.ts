import { expect, test } from '@playwright/test';

test.describe('Pricing page billing toggle (ja)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pricing');
  });

  test('shows monthly prices by default', async ({ page }) => {
    const wrapper = page.locator('.pricing-cards-wrapper');
    await expect(wrapper).toHaveAttribute('data-billing', 'monthly');

    const standardCard = page.locator('.pricing-card[data-plan="standard"]');
    const proCard = page.locator('.pricing-card[data-plan="pro"]');

    await expect(standardCard.locator('.billing-monthly').first()).toContainText('¥300');
    await expect(proCard.locator('.billing-monthly').first()).toContainText('¥500');
  });

  test('switches to yearly prices when toggled', async ({ page }) => {
    await page.click('[data-billing-toggle="yearly"]');

    const wrapper = page.locator('.pricing-cards-wrapper');
    await expect(wrapper).toHaveAttribute('data-billing', 'yearly');

    const yearlyButton = page.locator('[data-billing-toggle="yearly"]');
    await expect(yearlyButton).toHaveAttribute('aria-pressed', 'true');

    const standardCard = page.locator('.pricing-card[data-plan="standard"]');
    const proCard = page.locator('.pricing-card[data-plan="pro"]');

    // Yearly total for Standard: 2400, Pro: 4800
    await expect(standardCard.locator('span.billing-yearly').first()).toContainText('¥2,400');
    await expect(proCard.locator('span.billing-yearly').first()).toContainText('¥4,800');

    // Monthly equivalent annotation and savings text
    await expect(standardCard.locator('div.billing-yearly')).toContainText('月額¥200相当');
    await expect(standardCard.locator('div.billing-yearly')).toContainText(
      '年間¥1,200お得（33%割引）'
    );
    await expect(proCard.locator('div.billing-yearly')).toContainText('月額¥400相当');
    await expect(proCard.locator('div.billing-yearly')).toContainText('年間¥1,200お得（20%割引）');
  });

  test('Free plan stays at ¥0 regardless of toggle', async ({ page }) => {
    const freeCard = page.locator('.pricing-card[data-plan="free"]');
    await expect(freeCard).toContainText('Free');

    await page.click('[data-billing-toggle="yearly"]');
    await expect(freeCard).toContainText('Free');
    // No price-per-month rendering on the free card
    await expect(freeCard.locator('.billing-monthly')).toHaveCount(0);
    await expect(freeCard.locator('span.billing-yearly')).toHaveCount(0);
  });
});

test.describe('Pricing page billing toggle (en)', () => {
  test('switches to yearly with localized savings text', async ({ page }) => {
    await page.goto('/en/pricing');
    await page.click('[data-billing-toggle="yearly"]');

    const standardCard = page.locator('.pricing-card[data-plan="standard"]');
    await expect(standardCard.locator('div.billing-yearly')).toContainText(
      'Save ¥1,200 per year (33%)'
    );

    const proCard = page.locator('.pricing-card[data-plan="pro"]');
    await expect(proCard.locator('div.billing-yearly')).toContainText('Save ¥1,200 per year (20%)');
  });
});

for (const locale of ['ja', 'en']) {
  test(`Home plan benefits and yearly savings (${locale})`, async ({ page }) => {
    await page.goto(locale === 'ja' ? '/' : '/en/');
    await page.click('[data-billing-toggle="yearly"]');
    const standard = page.locator('.plan-standard');
    const pro = page.locator('.plan-pro');
    await expect(standard.locator('.plan-yearly-note')).toContainText(/1,200.*33%/);
    await expect(pro.locator('.plan-yearly-note')).toContainText(/1,200.*20%/);
    await expect(standard).toContainText(/5色|Five share card colors/);
    await expect(standard).not.toContainText(/トレンド分析|Trend analysis/);
    await expect(pro).toContainText(/トレンド分析|Trend analysis/);
  });
}

for (const locale of ['ja', 'en']) {
  test(`Feature cards show eligible plans (${locale})`, async ({ page }) => {
    await page.goto(locale === 'ja' ? '/features' : '/en/features');
    const cards = page.getByRole('article');
    await expect(cards.filter({ hasText: /今週の統計|This Week’s Stats/ })).toContainText(
      /Free.*Standard.*Pro/
    );
    await expect(cards.filter({ hasText: /背景色|Five share card colors/ })).toContainText(
      'Standard / Pro'
    );
    const trend = cards.filter({ hasText: /トレンド分析|Trend Analysis/ });
    await expect(trend).toContainText('Pro');
    await expect(trend).not.toContainText('Standard');
  });
}
