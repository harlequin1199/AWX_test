import { expect, test } from '@playwright/test';
import { mockCalcQueue, openExchangeForm } from './helpers';

const startupResponse = {
  inAmount: 10000,
  outAmount: 150000,
  isStraight: true,
  price: ['15', '0.06666667'] as [string, string],
};

const delayedForwardResponse = {
  inAmount: 17507500,
  outAmount: 262612500,
  isStraight: true,
  price: ['15', '0.06666667'] as [string, string],
};

test('disables controls and shows updating copy during a preset refresh', async ({ page }) => {
  await mockCalcQueue(page, [
    { body: startupResponse },
    { body: startupResponse },
    { body: delayedForwardResponse, delayMs: 250 },
  ]);

  await openExchangeForm(page);
  await expect(page.getByRole('textbox', { name: 'USDT amount' })).toHaveValue('150000.00');

  await page.getByRole('button', { name: '25%' }).first().click();

  await expect(page.getByText(/updating the quote/i)).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toBeDisabled();
  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toBeEnabled();
});

test('re-enables the form after the preset quote is applied', async ({ page }) => {
  await mockCalcQueue(page, [
    { body: startupResponse },
    { body: startupResponse },
    { body: delayedForwardResponse, delayMs: 250 },
  ]);

  await openExchangeForm(page);
  await expect(page.getByRole('textbox', { name: 'USDT amount' })).toHaveValue('150000.00');

  await page.getByRole('button', { name: '25%' }).first().click();

  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toBeEnabled();
  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toHaveValue('17507500');
});
