import { expect, type Page } from '@playwright/test';

export type CalcResponse = {
  inAmount: number;
  outAmount: number;
  isStraight: boolean;
  price: [string, string];
};

export async function mockCalcSequence(page: Page, responses: CalcResponse[]) {
  let index = 0;

  await page.route('**/b2api/change/user/pair/calc', async (route) => {
    const response = responses[Math.min(index, responses.length - 1)];
    index += 1;

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(response),
    });
  });
}

export async function mockPendingCalc(page: Page) {
  await page.route('**/b2api/change/user/pair/calc', async () => {
    await new Promise(() => {});
  });
}

export async function openExchangeForm(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toBeVisible();
}
