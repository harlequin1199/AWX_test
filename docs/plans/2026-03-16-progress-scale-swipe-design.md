# Progress Scale Swipe Design

## Goal

Add mouse drag support to both percentage scales so the user can choose any value from 0% to 100% in 1% steps without changing the current visual design.

## Constraints

- Preserve the current segmented appearance and styling of `ProgressScale`.
- Keep existing preset button behavior for `25%`, `50%`, `75%`, and `100%`.
- Support the same interaction model on both the `RUB` and `USDT` scales.
- Do not change the existing recalculation pipeline in `App.tsx`.
- Disabled scales must ignore drag interaction.

## Recommended Approach

Extend `ProgressScale` so the existing segmented control also acts as a drag surface. Pointer movement across the full width of the scale will be converted into an exact percentage, rounded to an integer step of 1%. The visual fill will update immediately using the existing exact-percent rendering logic, and the selected percent will be committed through the existing `onSelectPercent` callback when the drag finishes.

This preserves the current design because the visible DOM structure and styling can remain effectively unchanged. The feature is additive: preset clicks still work, and drag becomes an additional input method.

## Interaction Design

- `pointerdown` on the scale starts drag when the control is enabled.
- While dragging, pointer position relative to the scale width is mapped to `0..100`.
- The mapped value is rounded to the nearest integer percent.
- The fill preview updates immediately during drag.
- `pointerup` or `pointercancel` ends drag and commits the chosen percent through `onSelectPercent`.
- A normal click on a preset button continues to select the preset directly.

## Architecture

### `ProgressScale`

Add local drag state to track whether a pointer interaction is active and what temporary percent should be previewed. Reuse the component's existing exact fill math so the drag preview renders through the same segmented-fill path already used for `percent` and `previewPercent`.

The component should expose drag changes through the existing `onSelectPercent(percent: number)` callback only when the user finishes the drag. This avoids changing the public contract used by `App.tsx`.

### `App.tsx`

No architectural change is required. The existing percent handlers already accept any numeric percentage and normalize it into a range value before triggering recalculation. Drag selection can reuse those handlers unchanged.

## Error Handling And Edge Cases

- Clamp pointer-derived values to `0..100`.
- Ignore drag events when the component is disabled.
- Treat very small movement as a click so preset buttons remain reliable.
- Ensure pointer cancellation cleans up local drag state.

## Testing

- Add a failing component test proving drag can select a non-preset value such as `63%`.
- Add a failing component test proving a disabled scale ignores drag.
- Keep an existing click test to verify preset buttons still select exact preset values.
- Add an app-level test proving drag uses the same commit and recalculation path as preset clicks.

## Risks

- Pointer event handling can interfere with button clicks if drag and click thresholds are not separated cleanly.
- The preview state must not get stuck after pointer cancellation or disabled-state transitions.
- Tests should avoid brittle pixel-perfect assumptions and instead assert callback values and segmented fill state.
