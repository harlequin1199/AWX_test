# Progress Scale Live Preview Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make progress-scale dragging continuous, update both inputs live from a shared preview percent, and mark the secondary value as approximate until the API confirms it on release.

**Architecture:** Keep `ProgressScale` focused on pointer interaction and preview callbacks, and move the shared live-preview state into `src/App.tsx`. During drag, `App` computes temporary primary and secondary display values locally from one percent and delays all API work until release so the existing recalculation pipeline remains the source of truth for committed values.

**Tech Stack:** React, TypeScript, MUI, Vitest, Testing Library, Decimal.js

---

### Task 1: Define continuous drag preview behavior in `ProgressScale`

**Files:**
- Modify: `src/features/exchange/components/ProgressScale.test.tsx`
- Verify only: `src/features/exchange/components/ProgressScale.tsx`

**Step 1: Write the failing test**

Add a focused test proving pointer movement emits preview values before release.

```tsx
it('emits live preview percentages while dragging', () => {
  const onPreviewPercent = vi.fn();

  render(
    <ProgressScale
      ariaLabel="RUB amount presets"
      percent="25.00"
      onPreviewPercent={onPreviewPercent}
      onSelectPercent={vi.fn()}
    />,
  );

  const scale = screen.getAllByRole('group', { name: 'RUB amount presets' }).at(-1);
  expect(scale).toBeTruthy();
  if (!scale) {
    throw new Error('Expected progress scale group to be rendered');
  }

  vi.spyOn(scale, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    width: 400,
    height: 28,
    right: 400,
    bottom: 28,
    toJSON: () => ({}),
  } as DOMRect);

  dispatchPointerEvent(scale, 'pointerDown', 40, 1);
  dispatchPointerEvent(scale, 'pointerMove', 100, 1);
  dispatchPointerEvent(scale, 'pointerMove', 252, 1);

  expect(onPreviewPercent).toHaveBeenNthCalledWith(1, 10);
  expect(onPreviewPercent).toHaveBeenNthCalledWith(2, 25);
  expect(onPreviewPercent).toHaveBeenNthCalledWith(3, 63);
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/features/exchange/components/ProgressScale.test.tsx`

Expected: FAIL because `ProgressScale` does not yet emit preview updates to the parent.

**Step 3: Write the next failing test**

Add a regression test proving release ends preview and still commits once.

```tsx
it('commits only on release after live preview updates', () => {
  const onPreviewPercent = vi.fn();
  const onSelectPercent = vi.fn();

  render(
    <ProgressScale
      ariaLabel="USDT amount presets"
      percent="40.00"
      onPreviewPercent={onPreviewPercent}
      onSelectPercent={onSelectPercent}
    />,
  );

  const scale = screen.getAllByRole('group', { name: 'USDT amount presets' }).at(-1);
  expect(scale).toBeTruthy();
  if (!scale) {
    throw new Error('Expected progress scale group to be rendered');
  }

  vi.spyOn(scale, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    width: 400,
    height: 28,
    right: 400,
    bottom: 28,
    toJSON: () => ({}),
  } as DOMRect);

  dispatchPointerEvent(scale, 'pointerDown', 40, 2);
  dispatchPointerEvent(scale, 'pointerMove', 320, 2);

  expect(onSelectPercent).not.toHaveBeenCalled();

  dispatchPointerEvent(scale, 'pointerUp', 320, 2);

  expect(onSelectPercent).toHaveBeenCalledTimes(1);
  expect(onSelectPercent).toHaveBeenCalledWith(80);
});
```

**Step 4: Run test to verify it fails**

Run: `npm test -- src/features/exchange/components/ProgressScale.test.tsx`

Expected: FAIL on the new preview callback expectations.

**Step 5: Commit**

```bash
git add src/features/exchange/components/ProgressScale.test.tsx
git commit -m "test: define live drag preview behavior"
```

### Task 2: Implement continuous preview callbacks in `ProgressScale`

**Files:**
- Modify: `src/features/exchange/components/ProgressScale.tsx`
- Test: `src/features/exchange/components/ProgressScale.test.tsx`

**Step 1: Write minimal implementation**

Update `ProgressScale` to:

- add optional `onPreviewPercent?: (percent: number) => void`
- add optional `onPreviewEnd?: () => void`
- replace the integer percent mapping with a floating-point helper such as:

```ts
function percentFromClientX(clientX: number, rect: DOMRect | Pick<DOMRect, 'left' | 'width'>) {
  if (rect.width <= 0) {
    return 0;
  }

  const relativeX = Math.min(rect.width, Math.max(0, clientX - rect.left));
  return (relativeX / rect.width) * 100;
}
```

- keep the local drag fill preview smooth by storing the float percent
- call `onPreviewPercent(nextPercent)` on pointer down and pointer move
- commit with `onSelectPercent(Math.round(nextPercent))` on pointer up
- call `onPreviewEnd()` when drag finishes or is cancelled
- keep preset button click behavior unchanged

**Step 2: Run tests to verify they pass**

Run: `npm test -- src/features/exchange/components/ProgressScale.test.tsx`

Expected: PASS.

**Step 3: Refactor safely**

If needed, extract small helpers for drag cleanup or scale rect lookup, but do not change visual tokens or public behavior beyond the new preview callbacks.

**Step 4: Re-run tests**

Run: `npm test -- src/features/exchange/components/ProgressScale.test.tsx`

Expected: PASS with no warnings.

**Step 5: Commit**

```bash
git add src/features/exchange/components/ProgressScale.tsx src/features/exchange/components/ProgressScale.test.tsx
git commit -m "feat: add live preview callbacks to progress scale"
```

### Task 3: Define app-level shared preview behavior

**Files:**
- Modify: `src/App.test.tsx`
- Verify only: `src/App.tsx`
- Verify only: `src/features/exchange/components/AmountField.tsx`

**Step 1: Write the failing test**

Add an app-level test proving both inputs update during drag before the API request is sent.

```tsx
it('updates both inputs locally while dragging before commit', async () => {
  calculatePairAmount.mockResolvedValueOnce(startupResponse);
  calculatePairAmount.mockResolvedValueOnce({
    inAmount: 44103700,
    outAmount: 661555500,
    isStraight: true,
    price: ['15', '0.06666667'],
  });

  render(<App />);
  await screen.findByDisplayValue('10000');

  const scale = screen.getByRole('group', { name: 'RUB amount presets' });
  vi.spyOn(scale, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    width: 400,
    height: 28,
    right: 400,
    bottom: 28,
    toJSON: () => ({}),
  } as DOMRect);

  dispatchPointerEvent(scale, 'pointerDown', 12, 1);
  dispatchPointerEvent(scale, 'pointerMove', 252, 1);

  expect(screen.getByRole('textbox', { name: 'RUB amount' })).toHaveDisplayValue('44103700');
  expect(screen.getByRole('textbox', { name: 'USDT amount' })).toHaveDisplayValue(/6615/);
  expect(calculatePairAmount).toHaveBeenCalledTimes(1);
});
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/App.test.tsx`

Expected: FAIL because only the active side updates today and no shared drag preview exists.

**Step 3: Write the next failing test**

Add a regression test proving the secondary side is marked approximate during drag and loses the marker after commit.

```tsx
it('shows an approximate marker on the secondary value only while dragging', async () => {
  calculatePairAmount.mockResolvedValueOnce(startupResponse);
  calculatePairAmount.mockResolvedValueOnce({
    inAmount: 44103700,
    outAmount: 661555500,
    isStraight: true,
    price: ['15', '0.06666667'],
  });

  render(<App />);
  await screen.findByDisplayValue('10000');

  const scale = screen.getByRole('group', { name: 'RUB amount presets' });
  vi.spyOn(scale, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    width: 400,
    height: 28,
    right: 400,
    bottom: 28,
    toJSON: () => ({}),
  } as DOMRect);

  dispatchPointerEvent(scale, 'pointerDown', 12, 1);
  dispatchPointerEvent(scale, 'pointerMove', 252, 1);

  expect(screen.getByDisplayValue(/≈/)).toBeTruthy();

  dispatchPointerEvent(scale, 'pointerUp', 252, 1);

  await waitFor(() => {
    expect(screen.queryByDisplayValue(/≈/)).toBeNull();
  });
});
```

**Step 4: Run test to verify it fails**

Run: `npm test -- src/App.test.tsx`

Expected: FAIL on the new preview-marker expectations.

**Step 5: Commit**

```bash
git add src/App.test.tsx
git commit -m "test: define shared drag preview behavior"
```

### Task 4: Implement shared preview state in `App`

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/features/exchange/components/AmountField.tsx` if input display needs explicit prefix support
- Test: `src/App.test.tsx`

**Step 1: Write minimal implementation**

Update `App.tsx` to:

- add shared drag-preview state, for example:

```ts
type DragPreviewState = {
  percent: number;
  source: 'primary' | 'secondary';
} | null;
```

- compute preview values from that shared percent:
  - `primaryPreviewValue`
  - `secondaryPreviewValue`
- feed preview percent to both `ProgressScale` instances
- wire `onPreviewPercent` on both scales so dragging either scale updates one shared preview percent
- clear preview state on release or cancel
- continue using the existing API-backed commit path on `onSelectPercent`
- ensure `scheduleRecalculation` is not called during preview movement

If `AmountField` cannot render a prefixed approximate value cleanly, add a minimal prop such as:

```ts
displayPrefix?: string
```

and apply it only to the rendered input value while the field is in preview mode.

**Step 2: Run targeted tests**

Run: `npm test -- src/App.test.tsx`

Expected: PASS.

**Step 3: Refactor safely**

If needed, extract a helper for:

- percent-to-primary preview mapping
- percent-to-secondary preview mapping
- preview display formatting with `≈`

Do not change the request cooldown logic or normalization rules.

**Step 4: Re-run targeted tests**

Run: `npm test -- src/App.test.tsx src/features/exchange/components/ProgressScale.test.tsx`

Expected: PASS.

**Step 5: Commit**

```bash
git add src/App.tsx src/App.test.tsx src/features/exchange/components/AmountField.tsx src/features/exchange/components/ProgressScale.tsx src/features/exchange/components/ProgressScale.test.tsx
git commit -m "feat: add shared live preview for progress scale drag"
```

### Task 5: Final verification

**Files:**
- Verify: `src/App.tsx`
- Verify: `src/App.test.tsx`
- Verify: `src/features/exchange/components/AmountField.tsx`
- Verify: `src/features/exchange/components/ProgressScale.tsx`
- Verify: `src/features/exchange/components/ProgressScale.test.tsx`

**Step 1: Run focused verification**

Run: `npm test -- src/features/exchange/components/ProgressScale.test.tsx src/App.test.tsx`

Expected: PASS.

**Step 2: Run broader regression check**

Run: `npm test`

Expected: PASS, or if unrelated existing failures appear, document them clearly.

**Step 3: Review diff**

Run: `git diff -- src/App.tsx src/App.test.tsx src/features/exchange/components/AmountField.tsx src/features/exchange/components/ProgressScale.tsx src/features/exchange/components/ProgressScale.test.tsx`

Expected: Only live-preview drag logic, approximate-value display, and related tests are included.

**Step 4: Commit final cleanup if needed**

```bash
git add src/App.tsx src/App.test.tsx src/features/exchange/components/AmountField.tsx src/features/exchange/components/ProgressScale.tsx src/features/exchange/components/ProgressScale.test.tsx
git commit -m "chore: finalize progress scale live preview"
```
