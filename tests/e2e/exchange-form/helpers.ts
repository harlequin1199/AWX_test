import { expect, type Locator, type Page } from '@playwright/test';

export type CalcResponse = {
  inAmount: number;
  outAmount: number;
  isStraight: boolean;
  price: [string, string];
};

export type CalcRequest = {
  inAmount: number | null;
  outAmount: number | null;
};

export type MockRouteStep = {
  body: CalcResponse | Record<string, unknown>;
  delayMs?: number;
  status?: number;
};

async function routeCalcSequence(
  page: Page,
  responses: CalcResponse[],
  onRequest?: (request: CalcRequest) => void,
) {
  let index = 0;

  await page.route('**/b2api/change/user/pair/calc', async (route) => {
    const postData = route.request().postDataJSON() as CalcRequest;
    const response = responses[Math.min(index, responses.length - 1)];
    index += 1;
    onRequest?.(postData);

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(response),
    });
  });
}

export async function mockCalcSequence(page: Page, responses: CalcResponse[]) {
  await routeCalcSequence(page, responses);
}

export async function trackCalcRequests(page: Page, responses: CalcResponse[]) {
  const requests: CalcRequest[] = [];
  await routeCalcSequence(page, responses, (request) => {
    requests.push(request);
  });
  return requests;
}

export async function mockCalcQueue(page: Page, queue: MockRouteStep[]) {
  let index = 0;

  await page.route('**/b2api/change/user/pair/calc', async (route) => {
    const step = queue[Math.min(index, queue.length - 1)];
    index += 1;

    if (step.delayMs) {
      await page.waitForTimeout(step.delayMs);
    }

    await route.fulfill({
      status: step.status ?? 200,
      contentType: 'application/json',
      body: JSON.stringify(step.body),
    });
  });
}

export async function mockPendingCalc(page: Page) {
  await page.route('**/b2api/change/user/pair/calc', async () => {
    await new Promise(() => {});
  });
}

export async function mockCalcError(
  page: Page,
  status: number,
  body: Record<string, unknown>,
) {
  await page.route('**/b2api/change/user/pair/calc', async (route) => {
    await route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  });
}

export async function readFillStyle(locator: Locator) {
  return locator.evaluate((node) => ({
    width: (node as HTMLElement).style.width,
    transition: (node as HTMLElement).style.transition,
  }));
}

export async function openExchangeForm(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toBeVisible();
}
