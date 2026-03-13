# AWX Exchange Scaffold Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a minimal React + TypeScript scaffold in the current folder and initialize Git with the correct ignore rules.

**Architecture:** The project stays intentionally small: one app shell, one placeholder page, one API stub, and one stylesheet. The provided Vite proxy configuration is preserved and wrapped in a valid `defineConfig` export.

**Tech Stack:** Vite, React, TypeScript

---

### Task 1: Initialize repository metadata

**Files:**
- Create: `.gitignore`
- Create: `package.json`

**Step 1:** Add ignore rules for build outputs, dependencies, editor noise, and local source artifacts (`task.md`, `React ТЗv3.pdf`, `maket.png`).

**Step 2:** Add a minimal `package.json` with `dev`, `build`, and `preview` scripts.

### Task 2: Add TypeScript and Vite configuration

**Files:**
- Modify: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.app.json`
- Create: `tsconfig.node.json`

**Step 1:** Convert the provided Vite snippet into a complete valid config file.

**Step 2:** Add minimal TypeScript configs for the app and Vite config.

### Task 3: Add the React application scaffold

**Files:**
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`
- Create: `src/api/client.ts`
- Create: `src/vite-env.d.ts`

**Step 1:** Add the Vite HTML entry.

**Step 2:** Add the React bootstrap and app shell.

**Step 3:** Add a small placeholder layout and shared styles suitable for later exchange-form work.

**Step 4:** Add a typed API stub that points to `/b2api` through the configured proxy.

### Task 4: Initialize Git

**Files:**
- Modify: Git metadata only

**Step 1:** Run `git init`.

**Step 2:** Verify ignored files do not appear as tracked candidates in `git status --short`.

**Note:** TDD and test files are intentionally omitted for this scaffold because the user explicitly requested to disable TDD for this task.
