# CLAUDE.md

Project-level rules and context for Claude Code working in this
repository. Read this **before** opening files.

## What this project is

Horse-racing case study for the **Insider One** front-end developer
assessment. The brief lives at `Insider One Case Study - Front-end
Developer.pdf` in the repo root. Quality bar is "production code", not
prototype — the submission is judged on clean code, testing discipline
(ESLint, unit, E2E, visual), and Vue/Pinia architecture.

## Stack

- **Vue 3** — `<script setup>`, Composition API only
- **TypeScript** — `strict: true`, `noUncheckedIndexedAccess: true`
- **Pinia** — setup-store style only: `defineStore('name', () => { ... })`
- **Vite 6** + `vite-plugin-vue-devtools`
- **Vitest** + `@vue/test-utils` + `happy-dom`
- **Playwright** — functional E2E and visual regression
- **ESLint 9** (flat config) + **Prettier**

## Repository layout

```
src/
├── components/        Single-purpose .vue files, scoped styles only
├── composables/       Cross-cutting reactive logic (use* prefix)
├── stores/            Pinia stores — one per domain
├── utils/             Pure, side-effect-free helpers
├── constants/         Tunables, palettes, magic numbers
├── types/             Domain types only (no React-style util types here)
└── App.vue / main.ts  Composition root

tests/
├── unit/              Vitest specs mirroring src/ structure
├── e2e/               Playwright functional specs
└── visual/            Playwright visual regression specs + __screenshots__
```

## Quality gates (must stay green)

Run locally before claiming a task is done. CI mirrors these via
`.github/workflows/ci.yml`.

```bash
npm run verify        # lint + type-check + unit tests + build
npm run test:e2e      # functional Playwright suite
npm run test:visual   # visual regression (platform-sensitive)
```

| Command | What it checks |
|---------|----------------|
| `npm run lint:check` | ESLint, zero warnings allowed |
| `npm run type-check` | `vue-tsc --build` |
| `npm run test:unit:run` | All Vitest specs |
| `npm run build-only` | Production Vite build |
| `npm run test:e2e` | Playwright functional flows |
| `npm run test:visual` | Playwright visual regression |

**Never** suppress an ESLint rule without a one-line `// eslint-disable-*`
comment explaining why. **Never** skip a test to make CI green — fix the
underlying issue.

---

# Coding rules

## TypeScript

✅ DO:
- Annotate the return type of every exported function.
- Use `interface` for object shapes that participate in a domain (e.g.
  `Horse`, `RaceRound`); use `type` for unions, intersections, mapped
  types.
- Narrow with type guards (`if (x === undefined) return`) over the
  non-null assertion `!`.
- Mark domain object fields `readonly` when they are conceptually
  immutable (see `src/types/index.ts`).
- Use `unknown` when the type is genuinely unknown at a boundary.

🚫 DON'T:
- Use `any`. Ever. Use `unknown` plus narrowing.
- Use `as unknown as X` to bypass the type checker.
- Use `!` on cross-module values; only use it locally where the invariant
  is obvious in the same function.
- Add `// @ts-ignore` or `// @ts-expect-error` without a one-line reason.
- Disable `strict` flags in `tsconfig.app.json`.

## Vue components

✅ DO:
- Use `<script setup lang="ts">` for every `.vue` file.
- Define props with `defineProps<{ ... }>()` (type-based, not runtime).
- Type emits with `defineEmits<{ event: [arg: T] }>()` when used.
- Keep each component **single-purpose**. If you find yourself adding a
  fourth conditional `<template v-if>` branch, split the component.
- Put styling in `<style scoped>` only.
- Use BEM-like class names: `.panel`, `.panel__body`, `.panel--active`.
- Add `data-test="..."` to any element a test would target.

🚫 DON'T:
- Use the Options API or `Vue.extend`.
- Use global `<style>` without `scoped` in a component file.
- Mutate props or reach into parent state from a child — emit events.
- Use `:key="index"` for stable lists; use a stable id.
- Inline complex business logic in templates — move it to a `computed`.

## Composables

✅ DO:
- Prefix with `use` (`useRaceEngine`).
- Return a flat object of refs / computeds / functions.
- Clean up side effects via `onScopeDispose` (RAF, intervals, observers).
- Be safe to call multiple times in dev (HMR) — no module-level mutable
  singletons.

🚫 DON'T:
- Read `route` / `router` / `window` at module top level — read inside
  the composable function.
- Trigger network or write side effects in setup. Defer behind a function.

## Pinia stores

✅ DO:
- Use setup-style: `defineStore('horses', () => { ... })`.
- Expose state via `ref`, derived data via `computed`, mutations via
  named functions.
- Keep each store domain-focused: `horses` knows nothing about race
  timing; `race` knows nothing about animation frames.
- Cross-store reads are fine in one direction (`race` → `horses`).

🚫 DON'T:
- Add a second store for what is one domain.
- Mutate another store's state directly — call its action.
- Persist to `localStorage` here. Not in scope.

## Styling

✅ DO:
- Use CSS custom properties from `src/style.css` (`--color-*`,
  `--color-accent`, etc.) instead of hardcoded colors.
- Keep layout containers in `App.vue`; component-internal layout in the
  component itself.
- Prefer `flexbox` / `grid` over absolute positioning, except where the
  visual demands it (race horses, finish line).

🚫 DON'T:
- Introduce a CSS framework (Tailwind, Bootstrap, UnoCSS, etc.).
- Add a CSS-in-JS library.
- Use `!important` to win specificity battles — refactor selectors.

## Utilities and pure code

✅ DO:
- Keep utilities pure and side-effect-free.
- When randomness or time is involved, accept it as an injected parameter
  with a sensible default (`rng: () => number = Math.random`).
- Co-locate constants under `src/constants/` and re-export them, do not
  duplicate magic numbers in components.

🚫 DON'T:
- Reach into Pinia stores from `utils/`. Utilities are domain-pure.
- Mutate input arrays. Return a new array.

---

# Testing rules

## Unit (Vitest)

✅ DO:
- Mirror source structure: `src/foo.ts` → `tests/unit/foo.spec.ts`.
- Group tests with `describe` per unit, `it` per behavior.
- Name `it` blocks with user-visible behavior ("returns a faster time
  for a higher-condition horse"), not implementation ("calls
  Math.random with min/max").
- Use `createPinia() + setActivePinia()` for store tests that need real
  store behavior.
- Mock randomness via `vi.spyOn(Math, 'random').mockReturnValueOnce(...)`
  when asserting deterministic outputs.

🚫 DON'T:
- Test private internals via casting.
- Assert against snapshot string blobs except where the format is the
  feature.
- Skip with `it.skip` to suppress noise — delete or fix the test.

## E2E (Playwright)

✅ DO:
- Drive the app through user-visible actions (clicks, expects on text or
  test ids).
- Reference elements via `page.getByTestId('...')`. The
  `testIdAttribute` is `data-test`.
- Keep selectors stable: use `data-test` rather than CSS classes.

🚫 DON'T:
- Use `page.waitForTimeout(...)` to wait for state — use a `toBe*` /
  `toHave*` matcher with a timeout instead. The only exception is the
  one annotated case in `tests/e2e/horse-racing.spec.ts`.
- Couple E2E tests to specific finish times — wait for a state change.

## Visual (Playwright)

✅ DO:
- Seed `Math.random` before navigation using `addInitScript` so that
  conditions, sampling and variance are reproducible.
- Pick UI states with no in-flight animation (initial, post-generate,
  fully-completed). Animations are otherwise time-sensitive and flaky.
- After an intentional UI change: `npm run test:visual:update`, then
  commit `tests/visual/__screenshots__/`.

🚫 DON'T:
- Add a visual test for a state that depends on wall-clock progress
  without first pinning the animation to a deterministic frame.
- Loosen `maxDiffPixelRatio` per-test to make a flaky test pass — fix the
  source of non-determinism.

---

# Accessibility

✅ DO:
- Give every interactive element a name (visible text or `aria-label`).
- Use semantic landmarks: `<header>`, `<main>`, `<section>`, `<article>`.
- Add `aria-live="polite"` on regions that update asynchronously
  (Results panel).
- Add `aria-busy="true"` on a region while it is in flight (race track
  while running).
- Mark decorative SVGs `aria-hidden="true"` and remove from the focus
  order with `focusable="false"`.

🚫 DON'T:
- Use color as the only signal — also use text or shape.
- Remove the focus outline globally; only restyle it.

# Performance

✅ DO:
- Use stable keys in `v-for`.
- Hoist invariant data with `const` outside reactive setup.
- Use `computed` for derived data that has multiple readers.
- Keep the production bundle under **100 KB** of JS (currently ~78 KB).

🚫 DON'T:
- Add a deep `watch({ deep: true })` without a justifying comment.
- Wrap large objects in `ref` when `shallowRef` is enough.

# Naming

- **Booleans** start with `is`, `has`, `can`, `should`.
- **Event handlers** start with `on` (`onGenerate`, `onToggle`).
- **Constants** are `UPPER_SNAKE_CASE` (`TOTAL_HORSES`).
- **Components and composables** are `PascalCase` and `useCamelCase`
  respectively.
- **Files**: components `PascalCase.vue`, everything else
  `kebab-case.ts`.

# Git and commits

✅ DO:
- Use Conventional Commits: `feat:`, `fix:`, `refactor:`, `test:`,
  `docs:`, `chore:`, `perf:`, `style:`, `build:`, `ci:`.
- Keep each commit single-concern and capable of passing `npm run verify`
  on its own.
- Reference the user's intent in the body when non-obvious.

🚫 DON'T:
- Use `--no-verify` or `-n` to skip hooks. Fix the failing hook instead.
- Force-push to `main`.
- Commit `.env*`, `playwright-report/`, `test-results/`, `dist/`, or
  `coverage/`.

---

# Architecture rules

- The **`race` store** models the state machine (`idle` / `running` /
  `paused` / `completed`) and stores program + results. It must not
  import animation code or talk to `requestAnimationFrame`.
- **`useRaceEngine`** owns the RAF loop, the per-horse progress map and
  writes back via `race.recordResult()`. Mount it once at the root.
- **Pure functions** in `utils/` accept RNG / clock parameters so they
  are deterministically testable.
- **Domain constants** (distances, horse count, palette, animation
  scaling) belong in `src/constants/race.ts`, not scattered across
  components.

# Don'ts (project-level)

- Don't add a UI library (Vuetify, Element Plus, Naive UI, etc.). The
  styling is intentionally hand-rolled to demonstrate CSS skill.
- Don't add Vue Router — there is no multi-page navigation.
- Don't switch from Pinia setup-stores to Options-style.
- Don't add new top-level dependencies without good reason; the bundle is
  intentionally small.
- Don't refactor passing tests "for style". If a test is broken, fix the
  test or the code, not both at once.
- Don't generate new top-level `.md` files unless the user asks. Use
  code and tests to communicate.
- Don't run `npm audit fix --force`, `git reset --hard`, `git push
  --force`, or any destructive command without explicit instruction.

# When in doubt

- Match the existing style of the file you're editing.
- Read at least one peer file before introducing a new pattern.
- If a rule above conflicts with a clear user instruction in the
  conversation, follow the user.
