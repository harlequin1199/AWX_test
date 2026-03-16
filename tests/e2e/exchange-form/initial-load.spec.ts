import { expect, test } from '@playwright/test';
import { mockCalcSequence, mockPendingCalc, openExchangeForm } from './helpers';

const startupResponse = {
  inAmount: 10000,
  outAmount: 150000,
  isStraight: true,
  price: ['15', '0.06666667'] as [string, string],
};

test('bootstraps with mocked calc responses', async ({ page }) => {
  await mockCalcSequence(page, [startupResponse]);

  await openExchangeForm(page);
});

test('keeps the receive side disabled while the first quote is loading', async ({ page }) => {
  await mockPendingCalc(page);

  await page.goto('/');

  await expect(page.getByText(/loading the first quote/i)).toHaveCount(0);
  await expect(page.getByRole('textbox', { name: 'USDT amount' })).toBeDisabled();
});

test('hydrates the receive amount after the first successful quote', async ({ page }) => {
  await mockCalcSequence(page, [startupResponse]);

  await openExchangeForm(page);

  await expect(page.getByRole('textbox', { name: 'USDT amount' })).toHaveValue('150000.00');
});
