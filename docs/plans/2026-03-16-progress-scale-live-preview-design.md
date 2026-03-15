# Progress Scale Live Preview Design

**Date:** 2026-03-16

**Goal:** Make the progress-scale swipe feel continuous, update both inputs live during drag, and clearly show that the secondary value is approximate until the API confirms it on release.

## Summary

The swipe interaction will become a local preview flow rather than a stepwise selection flow. While the pointer moves, the UI will update from one shared preview percent so both scales and both inputs stay visually synchronized. The API-backed quote pipeline remains commit-on-release only.

## User Experience

- Dragging across either scale updates the fill continuously instead of snapping to whole-percent stops.
- The left input updates immediately during drag because the user is directly choosing that amount.
- The right input also updates immediately during drag using a local preview derived from the latest known `secondaryRange`.
- The right input shows the prefix `≈` during drag to communicate that the value is approximate.
- Releasing the pointer commits the chosen percent through the existing recalculation flow.
- After the API response arrives, the preview state clears and the exact server-confirmed value replaces the approximate value.

## Data Flow

There will be one shared drag-preview percent in `App`. `ProgressScale` becomes an input device that emits:

- `onPreviewPercent` during pointer movement
- `onSelectPercent` on pointer release
- optional preview-end cleanup on cancel/release

`App` uses the shared preview percent to compute:

- `primaryPreviewValue` from `primaryRange`
- `secondaryPreviewValue` from the current `secondaryRange`

Those values are display-only until release. The API is not called on `pointermove`.

## Why This Approach

This keeps the interaction smooth without flooding the API with requests. It also preserves the current architecture where canonical values still come from the existing commit and quote update path. The only temporary approximation is the right-side preview, and the `≈` prefix makes that visible without adding noisy helper text.

## Scope

Files likely involved:

- `src/features/exchange/components/ProgressScale.tsx`
- `src/features/exchange/components/ProgressScale.test.tsx`
- `src/App.tsx`
- `src/App.test.tsx`
- possibly `src/features/exchange/components/AmountField.tsx` if the displayed value needs prefix support

## Testing Expectations

- `ProgressScale` should prove continuous preview updates on `pointermove`.
- `App` should prove both inputs change during drag from one shared preview percent.
- `App` should prove the secondary side shows `≈` only during drag.
- `App` should prove no API requests are made during movement and only one request happens on release.
