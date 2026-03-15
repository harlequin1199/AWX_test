import { expect, test } from '@playwright/test';
import { mockCalcError, mockCalcQueue, openExchangeForm } from './helpers';

const startupResponse = {
  inAmount: 10000,
  outAmount: 150000,
  isStraight: true,
  price: ['15', '0.06666667'] as [string, string],
};

const reverseResponse = {
  inAmount: 20000,
  outAmount: 300000,
  isStraight: false,
  price: ['15', '0.06666667'] as [string, string],
};

test('shows retry-oriented error copy instead of raw backend text', async ({ page }) => {
  await mockCalcError(page, 503, { message: 'API unavailable' });

  await page.goto('/');

  await expect(page.getByText(/couldn't update the quote|try again/i)).toBeVisible();
  await expect(page.getByText('API unavailable')).toHaveCount(0);
});

test('commits the receive input with keyboard Enter only', async ({ page }) => {
  await mockCalcQueue(page, [
    { body: startupResponse },
    { body: startupResponse },
    { body: reverseResponse },
  ]);

  await openExchangeForm(page);

  const receiveInput = page.getByRole('textbox', { name: 'USDT amount' });
  await expect(receiveInput).toHaveValue('150000.00');

  await receiveInput.focus();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('300000');
  await page.keyboard.press('Enter');

  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toHaveValue('20000');
});

test('stacks the exchange sections on mobile', async ({ page }) => {
  await mockCalcQueue(page, [{ body: startupResponse }, { body: startupResponse }]);
  await page.setViewportSize({ width: 390, height: 844 });

  await openExchangeForm(page);

  const boxes = await page.getByTestId('exchange-sections').locator(':scope > *').evaluateAll((nodes) =>
    nodes.map((node) => {
      const rect = (node as HTMLElement).getBoundingClientRect();
      return { x: Math.round(rect.x), y: Math.round(rect.y) };
    }),
  );

  expect(boxes).toHaveLength(2);
  expect(boxes[1].y).toBeGreaterThan(boxes[0].y);
  expect(boxes[1].x).toBe(boxes[0].x);
});

test('aligns the exchange sections in a row on desktop', async ({ page }) => {
  await mockCalcQueue(page, [{ body: startupResponse }, { body: startupResponse }]);
  await page.setViewportSize({ width: 1440, height: 900 });

  await openExchangeForm(page);

  const boxes = await page.getByTestId('exchange-sections').locator(':scope > *').evaluateAll((nodes) =>
    nodes.map((node) => {
      const rect = (node as HTMLElement).getBoundingClientRect();
      return { x: Math.round(rect.x), y: Math.round(rect.y) };
    }),
  );

  expect(boxes).toHaveLength(2);
  expect(boxes[1].x).toBeGreaterThan(boxes[0].x);
  expect(Math.abs(boxes[1].y - boxes[0].y)).toBeLessThanOrEqual(4);
});
