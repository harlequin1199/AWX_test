# Exchange Form E2E Design

**Date:** 2026-03-16

**Goal**

Add deterministic Playwright end-to-end coverage for the exchange form so we can verify the real browser UX/UI contract without depending on the live AWX API.

**Scope**

The E2E suite will validate:

- initial load behavior and first quote hydration;
- editing and commit flows for both amount fields;
- preset button behavior and quote refresh feedback;
- progress-scale fill and animation behavior;
- error presentation and disabled/loading/updating states;
- accessibility-oriented selectors and keyboard interaction;
- responsive layout checks on narrow and wide viewports.

**Approach**

The tests will stub `POST /b2api/change/user/pair/calc` in Playwright instead of calling the live backend. Each scenario will control its own sequence of mocked responses so assertions stay deterministic and focused on UI/UX behavior.

The suite will be organized around user-facing flows rather than implementation units. Shared helpers will live alongside the E2E tests to reduce repetition for API stubs, form bootstrapping, and progress-scale state reads.

**Test Areas**

## 1. Initial Load

- verify both amount regions render with accessible labels;
- verify the right field and its presets stay disabled while the first quote is loading;
- verify the loading copy is visible during the initial request;
- verify the first successful response hydrates the right amount and unlocks the right side.

## 2. Editing And Commit

- verify typing does not trigger recalculation on every keystroke;
- verify left input commits on blur and normalizes the value;
- verify right input commits on Enter and refreshes the paired amount;
- verify permissive input stays visible while editing and is normalized only on commit.

## 3. Presets And Feedback

- verify percent buttons trigger recalculation with mocked responses;
- verify controls disable while a request is in flight;
- verify updating status copy appears during follow-up requests;
- verify the form unlocks again after the response is applied.

## 4. Progress Fill Contract

- verify fill widths reflect the active percentage across segments;
- verify clicking a preset animates only the matching segment;
- verify manual commit moves the animation to the correct segment instead of leaving the old one active;
- verify both scales stay visually synchronized when the current UX expects that behavior.

## 5. Error And Responsive UX

- verify API failures show the user-facing retry message instead of raw backend errors;
- verify keyboard interaction works through accessible roles and Enter-to-commit behavior;
- verify the layout stacks on narrow viewports and aligns in a row on wider viewports.

**Out Of Scope**

- visual snapshot baselines;
- live AWX API coverage;
- pixel-perfect token validation for every style property.

**Test Structure**

Proposed structure:

- `tests/e2e/exchange-form/initial-load.spec.ts`
- `tests/e2e/exchange-form/editing-and-commit.spec.ts`
- `tests/e2e/exchange-form/presets-and-feedback.spec.ts`
- `tests/e2e/exchange-form/progress-fill.spec.ts`
- `tests/e2e/exchange-form/error-and-responsive.spec.ts`
- `tests/e2e/exchange-form/helpers.ts`

**Risks And Mitigations**

- Progress fill assertions can be brittle if they rely on screenshots. We will prefer DOM/style assertions on `data-testid` targets.
- Responsive assertions can be noisy if they infer layout indirectly. We will read computed styles or bounding boxes at explicit viewport sizes.
- Shared mock helpers can hide important scenario setup. Each spec will keep the response queue visible in the test body.
