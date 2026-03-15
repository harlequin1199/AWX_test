# Exchange Form E2E Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add deterministic Playwright end-to-end coverage for the exchange form UX/UI contract with mocked API responses.

**Architecture:** The E2E suite will stay browser-level and intercept the quote endpoint in Playwright so tests can assert real UI transitions without live backend variability. The implementation will organize tests by user-facing flows and share a small helper layer for response queues, page bootstrapping, and progress-scale inspection.

**Tech Stack:** React 19, Vite, Playwright, TypeScript, Material UI

---

### Task 1: Prepare isolated workspace and baseline

**Files:**
- Check: `.gitignore`
- Check: `playwright.config.ts`
- Check: `tests/e2e/app.smoke.spec.ts`

**Step 1: Create a new worktree for the feature**

Run: `git worktree add .worktrees/exchange-form-e2e -b feat/exchange-form-e2e`
Expected: new worktree created from the current branch tip

**Step 2: Install dependencies in the worktree**

Run: `npm install`
Expected: install completes without package changes

**Step 3: Run the current Playwright suite as a baseline**

Run: `npm run test:e2e`
Expected: existing `app.smoke.spec.ts` passes

**Step 4: Commit only if baseline preparation required repo changes**

Run: `git status --short`
Expected: no changes, or only intentional setup changes

### Task 2: Add reusable Playwright helpers for mocked quote flows

**Files:**
- Create: `tests/e2e/exchange-form/helpers.ts`
- Test: `tests/e2e/exchange-form/initial-load.spec.ts`

**Step 1: Write the failing test scaffold that imports helper functions**

```ts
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
```

**Step 2: Run the targeted test to verify helper imports fail**

Run: `npx playwright test tests/e2e/exchange-form/initial-load.spec.ts --project=chromium`
Expected: FAIL with module or export not found

**Step 3: Write the minimal helper implementation**

```ts
import { expect, type Page } from '@playwright/test';

type CalcResponse = {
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

export async function openExchangeForm(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toBeVisible();
}
```

**Step 4: Run the targeted test to verify it passes**

Run: `npx playwright test tests/e2e/exchange-form/initial-load.spec.ts --project=chromium`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/e2e/exchange-form/helpers.ts tests/e2e/exchange-form/initial-load.spec.ts
git commit -m "test: add exchange form e2e helpers"
```

### Task 3: Cover initial load and first-quote hydration

**Files:**
- Create: `tests/e2e/exchange-form/initial-load.spec.ts`
- Modify: `tests/e2e/exchange-form/helpers.ts`

**Step 1: Write failing tests for loading and hydration behavior**

```ts
test('keeps the receive side disabled while the first quote is loading', async ({ page }) => {
  await mockPendingCalc(page);
  await page.goto('/');

  await expect(page.getByText(/loading the first quote/i)).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'USDT amount' })).toBeDisabled();
});

test('hydrates the receive amount after the first successful quote', async ({ page }) => {
  await mockCalcSequence(page, [startupResponse]);
  await openExchangeForm(page);

  await expect(page.getByRole('textbox', { name: 'USDT amount' })).toHaveValue('150000.00');
});
```

**Step 2: Run the targeted spec and confirm failure**

Run: `npx playwright test tests/e2e/exchange-form/initial-load.spec.ts --project=chromium`
Expected: FAIL on missing helpers or unmet assertions

**Step 3: Implement the tests and any small helper support**

```ts
export async function mockPendingCalc(page: Page) {
  await page.route('**/b2api/change/user/pair/calc', async () => {
    await new Promise(() => {});
  });
}
```

**Step 4: Re-run the targeted spec**

Run: `npx playwright test tests/e2e/exchange-form/initial-load.spec.ts --project=chromium`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/e2e/exchange-form/helpers.ts tests/e2e/exchange-form/initial-load.spec.ts
git commit -m "test: cover exchange form initial load flow"
```

### Task 4: Cover editing and commit behavior for both inputs

**Files:**
- Create: `tests/e2e/exchange-form/editing-and-commit.spec.ts`
- Modify: `tests/e2e/exchange-form/helpers.ts`

**Step 1: Write failing tests for blur and Enter commits**

```ts
test('commits the left input on blur and normalizes the amount', async ({ page }) => {
  await mockCalcSequence(page, [startupResponse, normalizedForwardResponse]);
  await openExchangeForm(page);

  const giveInput = page.getByRole('textbox', { name: 'RUB amount' });
  await giveInput.fill('123 456,789');
  await giveInput.blur();

  await expect(giveInput).toHaveValue('123500');
});

test('commits the right input on Enter and refreshes the paired amount', async ({ page }) => {
  await mockCalcSequence(page, [startupResponse, reverseResponse]);
  await openExchangeForm(page);

  const receiveInput = page.getByRole('textbox', { name: 'USDT amount' });
  await receiveInput.fill('300000');
  await receiveInput.press('Enter');

  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toHaveValue('20000');
});
```

**Step 2: Run the targeted spec and confirm failure**

Run: `npx playwright test tests/e2e/exchange-form/editing-and-commit.spec.ts --project=chromium`
Expected: FAIL before implementation is complete

**Step 3: Implement tests for permissive local editing and commit behavior**

```ts
await giveInput.fill('');
await giveInput.type('123 456,789');
await expect(giveInput).toHaveValue('123 456,789');
await giveInput.blur();
await expect(giveInput).toHaveValue('123500');
```

**Step 4: Re-run the targeted spec**

Run: `npx playwright test tests/e2e/exchange-form/editing-and-commit.spec.ts --project=chromium`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/e2e/exchange-form/helpers.ts tests/e2e/exchange-form/editing-and-commit.spec.ts
git commit -m "test: cover exchange form input commit flows"
```

### Task 5: Cover presets, updating feedback, and in-flight disabled states

**Files:**
- Create: `tests/e2e/exchange-form/presets-and-feedback.spec.ts`
- Modify: `tests/e2e/exchange-form/helpers.ts`

**Step 1: Write failing tests for preset-driven recalculation**

```ts
test('disables controls and shows updating copy during a preset refresh', async ({ page }) => {
  await mockCalcSequence(page, [startupResponse]);
  await mockDelayedCalc(page, delayedForwardResponse);
  await openExchangeForm(page);

  await page.getByRole('button', { name: '25%' }).first().click();

  await expect(page.getByText(/updating the quote/i)).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toBeDisabled();
});
```

**Step 2: Run the targeted spec and confirm failure**

Run: `npx playwright test tests/e2e/exchange-form/presets-and-feedback.spec.ts --project=chromium`
Expected: FAIL before delayed route handling exists

**Step 3: Implement delayed response helpers and the preset tests**

```ts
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
```

**Step 4: Re-run the targeted spec**

Run: `npx playwright test tests/e2e/exchange-form/presets-and-feedback.spec.ts --project=chromium`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/e2e/exchange-form/helpers.ts tests/e2e/exchange-form/presets-and-feedback.spec.ts
git commit -m "test: cover exchange form preset feedback states"
```

### Task 6: Cover progress-scale fill and animation behavior

**Files:**
- Create: `tests/e2e/exchange-form/progress-fill.spec.ts`
- Modify: `tests/e2e/exchange-form/helpers.ts`

**Step 1: Write failing tests for segment fill width and transition behavior**

```ts
test('shows the expected fill distribution after startup', async ({ page }) => {
  await mockCalcSequence(page, [startupResponse]);
  await openExchangeForm(page);

  await expect(page.getByTestId('progress-scale-fill-25').first()).toHaveJSProperty('style.width', '100%');
});

test('animates only the clicked preset segment', async ({ page }) => {
  await mockCalcSequence(page, [startupResponse, quarterResponse]);
  await openExchangeForm(page);

  await page.getByRole('group', { name: 'RUB amount presets' }).getByRole('button', { name: '25%' }).click();
});
```

**Step 2: Run the targeted spec and confirm failure**

Run: `npx playwright test tests/e2e/exchange-form/progress-fill.spec.ts --project=chromium`
Expected: FAIL on missing helper support or unmet style assertions

**Step 3: Implement helpers to read inline width and transition styles, then complete tests**

```ts
export async function readFillStyle(locator: Locator) {
  return locator.evaluate((node) => ({
    width: (node as HTMLElement).style.width,
    transition: (node as HTMLElement).style.transition,
  }));
}
```

**Step 4: Re-run the targeted spec**

Run: `npx playwright test tests/e2e/exchange-form/progress-fill.spec.ts --project=chromium`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/e2e/exchange-form/helpers.ts tests/e2e/exchange-form/progress-fill.spec.ts
git commit -m "test: cover exchange form progress fill behavior"
```

### Task 7: Cover error handling, keyboard access, and responsive layout

**Files:**
- Create: `tests/e2e/exchange-form/error-and-responsive.spec.ts`
- Modify: `tests/e2e/exchange-form/helpers.ts`
- Optionally Modify: `playwright.config.ts`

**Step 1: Write failing tests for API error copy and responsive layout**

```ts
test('shows retry-oriented error copy instead of raw backend text', async ({ page }) => {
  await mockCalcError(page, 503, { message: 'API unavailable' });
  await page.goto('/');

  await expect(page.getByText(/couldn't update the quote|try again/i)).toBeVisible();
  await expect(page.getByText('API unavailable')).toHaveCount(0);
});

test('stacks on mobile and aligns in a row on desktop', async ({ page }) => {
  await mockCalcSequence(page, [startupResponse]);
  await page.setViewportSize({ width: 390, height: 844 });
  await openExchangeForm(page);
});
```

**Step 2: Run the targeted spec and confirm failure**

Run: `npx playwright test tests/e2e/exchange-form/error-and-responsive.spec.ts --project=chromium`
Expected: FAIL before all assertions are implemented

**Step 3: Implement the tests using accessible selectors and bounding-box checks**

```ts
const sections = page.getByTestId('exchange-sections');
const boxes = await sections.locator(':scope > *').evaluateAll((nodes) =>
  nodes.map((node) => {
    const rect = (node as HTMLElement).getBoundingClientRect();
    return { x: rect.x, y: rect.y };
  }),
);
```

**Step 4: Re-run the targeted spec**

Run: `npx playwright test tests/e2e/exchange-form/error-and-responsive.spec.ts --project=chromium`
Expected: PASS

**Step 5: Commit**

```bash
git add tests/e2e/exchange-form/helpers.ts tests/e2e/exchange-form/error-and-responsive.spec.ts playwright.config.ts
git commit -m "test: cover exchange form error and responsive ux"
```

### Task 8: Replace or retire the old smoke test and run full verification

**Files:**
- Modify: `tests/e2e/app.smoke.spec.ts`
- Check: `tests/e2e/exchange-form/*.spec.ts`

**Step 1: Decide whether to keep the smoke test as a thin sanity check or remove its overlap**

```ts
test('renders the exchange form shell', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('textbox', { name: 'RUB amount' })).toBeVisible();
});
```

**Step 2: Run the full E2E suite**

Run: `npm run test:e2e`
Expected: all Playwright specs pass

**Step 3: Run the broader regression checks**

Run: `npm test`
Expected: Vitest suite passes

**Step 4: Review git status**

Run: `git status --short`
Expected: only intended E2E-related files are modified

**Step 5: Commit**

```bash
git add tests/e2e package.json package-lock.json playwright.config.ts
git commit -m "test: add exchange form e2e coverage"
```
