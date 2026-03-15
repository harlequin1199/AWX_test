import { expect, test } from '@playwright/test';
import { mockCalcSequence, openExchangeForm, trackCalcRequests } from './helpers';

const startupResponse = {
  inAmount: 10000,
  outAmount: 150000,
  isStraight: true,
  price: ['15', '0.06666667'] as [string, string],
};

const normalizedForwardResponse = {
  ...startupResponse,
  inAmount: 123500,
  outAmount: 1852500,
};

const reverseResponse = {
  inAmount: 20000,
  outAmount: 300000,
  isStraight: false,
  price: ['15', '0.06666667'] as [string, string],
};

test('commits the left input on blur and normalizes the amount', async ({ page }) => {
  const requests = await trackCalcRequests(page, [
    startupResponse,
    startupResponse,
    normalizedForwardResponse,
  ]);

  await openExchangeForm(page);

  const giveInput = page.getByRole('textbox', { name: 'RUB amount' });
  await expect(page.getByRole('textbox', { name: 'USDT amount' })).toHaveValue('150000.00');
  const baselineCount = requests.length;

  await giveInput.fill('');
  await giveInput.pressSequentially('123 456,789');
  await expect(giveInput).toHaveValue('123 456,789');
  await expect.poll(() => requests.length).toBe(baselineCount);

  await giveInput.blur();

  await expect(giveInput).toHaveValue('123500');
  await expect.poll(() => requests.length).toBe(baselineCount + 1);
  await expect.poll(() => requests.at(-1)).toEqual(
    expect.objectContaining({
      inAmount: 123500,
      outAmount: null,
    }),
  );
});

test('commits the right input on Enter and refreshes the paired amount', async ({ page }) => {
  const requests = await trackCalcRequests(page, [startupResponse, startupResponse, reverseResponse]);

  await openExchangeForm(page);

  const receiveInput = page.getByRole('textbox', { name: 'USDT amount' });
  await expect(receiveInput).toHaveValue('150000.00');
  const baselineCount = requests.length;

  await receiveInput.fill('300000');
  await expect.poll(() => requests.length).toBe(baselineCount);

  await receiveInput.press('Enter');

  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toHaveValue('20000');
  await expect.poll(() => requests.length).toBe(baselineCount + 1);
  await expect.poll(() => requests.at(-1)).toEqual(
    expect.objectContaining({
      inAmount: null,
      outAmount: 300000,
    }),
  );
});

test('keeps permissive local editing visible until the left input is committed', async ({ page }) => {
  const requests = await trackCalcRequests(page, [
    startupResponse,
    startupResponse,
    normalizedForwardResponse,
  ]);

  await openExchangeForm(page);
  await expect(page.getByRole('textbox', { name: 'USDT amount' })).toHaveValue('150000.00');

  const giveInput = page.getByRole('textbox', { name: 'RUB amount' });
  const baselineCount = requests.length;
  await giveInput.fill('');
  await giveInput.pressSequentially('123 456,789');

  await expect(giveInput).toHaveValue('123 456,789');
  await expect.poll(() => requests.length).toBe(baselineCount);

  await giveInput.blur();

  await expect(giveInput).toHaveValue('123500');
});
