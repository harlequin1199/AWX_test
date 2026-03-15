import { expect, test } from '@playwright/test';
import { mockCalcQueue, openExchangeForm, readFillStyle } from './helpers';

const startupResponse = {
  inAmount: 10000,
  outAmount: 150000,
  isStraight: true,
  price: ['15', '0.06666667'] as [string, string],
};

test('keeps both scales empty after the startup quote lands at the minimum range', async ({ page }) => {
  await mockCalcQueue(page, [{ body: startupResponse }, { body: startupResponse }]);

  await openExchangeForm(page);
  await expect(page.getByRole('textbox', { name: 'USDT amount' })).toHaveValue('150000.00');

  const primaryFill = await readFillStyle(page.getByRole('group', { name: 'RUB amount presets' }).getByTestId('progress-scale-fill-25'));
  const secondaryFill = await readFillStyle(page.getByRole('group', { name: 'USDT amount presets' }).getByTestId('progress-scale-fill-25'));

  expect(primaryFill.width).toBe('0%');
  expect(primaryFill.transition).toBe('none');
  expect(secondaryFill.width).toBe('0%');
  expect(secondaryFill.transition).toBe('none');
});

test('animates only the clicked preset segment on both scales', async ({ page }) => {
  await mockCalcQueue(page, [
    { body: startupResponse },
    { body: startupResponse },
    { body: startupResponse, delayMs: 250 },
  ]);

  await openExchangeForm(page);
  await expect(page.getByRole('textbox', { name: 'USDT amount' })).toHaveValue('150000.00');

  const primaryScale = page.getByRole('group', { name: 'RUB amount presets' });
  const secondaryScale = page.getByRole('group', { name: 'USDT amount presets' });
  await primaryScale.getByRole('button', { name: '25%' }).click();
  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toBeDisabled();

  const primaryAnimated = await readFillStyle(primaryScale.getByTestId('progress-scale-fill-25'));
  const secondaryAnimated = await readFillStyle(secondaryScale.getByTestId('progress-scale-fill-25'));
  const primaryInactive = await readFillStyle(primaryScale.getByTestId('progress-scale-fill-50'));
  const secondaryInactive = await readFillStyle(secondaryScale.getByTestId('progress-scale-fill-50'));

  expect(primaryAnimated.width).toBe('100%');
  expect(primaryAnimated.transition).toContain('width 160ms');
  expect(secondaryAnimated.width).toBe('100%');
  expect(secondaryAnimated.transition).toContain('width 160ms');
  expect(primaryInactive.transition).toBe('none');
  expect(secondaryInactive.transition).toBe('none');
  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toBeEnabled();
});
