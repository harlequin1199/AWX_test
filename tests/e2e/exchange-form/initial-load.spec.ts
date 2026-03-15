import { test } from '@playwright/test';
import { mockCalcSequence, openExchangeForm } from './helpers';

test('bootstraps with mocked calc responses', async ({ page }) => {
  await mockCalcSequence(page, [
    {
      inAmount: 10000,
      outAmount: 150000,
      isStraight: true,
      price: ['15', '0.06666667'],
    },
  ]);

  await openExchangeForm(page);
});
