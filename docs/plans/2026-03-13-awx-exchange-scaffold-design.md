# AWX Exchange Scaffold Design

**Goal:** Create a minimal Vite + React + TypeScript project scaffold in the current workspace so the exchange form from `task.md` can be implemented on top of it later.

## Scope

- Initialize a local Git repository in `c:\Users\Ale\AWX_test`
- Add ignore rules so `task.md`, `React ТЗv3.pdf`, and `maket.png` are not tracked
- Keep the provided Vite proxy configuration and make it usable in a valid config file
- Add the smallest practical React + TypeScript app structure
- Add a placeholder screen and a lightweight API module stub for the future exchange calculator

## Architecture

- Use a small `src/` layout with `App`, shared styles, and an API client module
- Keep runtime dependencies to `react` and `react-dom`
- Keep development dependencies minimal: `vite`, `typescript`, React typings, and the React Vite plugin

## Constraints

- No TDD for this task, per user request
- No implementation of exchange business logic yet
- No PDF or task artifact files in Git
