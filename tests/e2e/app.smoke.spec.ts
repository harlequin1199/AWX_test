import { expect, test } from '@playwright/test';
import { mockCalcQueue, openExchangeForm } from './exchange-form/helpers';

const startupResponse = {
  inAmount: 10000,
  outAmount: 150000,
  isStraight: true,
  price: ['15', '0.06666667'] as [string, string],
};

test('renders the exchange form shell', async ({ page }) => {
  await mockCalcQueue(page, [{ body: startupResponse }, { body: startupResponse }]);

  await openExchangeForm(page);

  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'USDT amount' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'RUB amount presets' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'USDT amount presets' })).toBeVisible();
});
