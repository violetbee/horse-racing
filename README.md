# Horse Racing — Insider One Case Study

Interactive horse-racing game built for the Insider One front-end developer
assessment. Twenty horses, six rounds at increasing distances, animated
rendering, and a Pinia-backed state machine.

## Stack

| Concern | Choice |
|--------|--------|
| Framework | **Vue 3** (Composition API, `<script setup>`) |
| Language | **TypeScript** (strict, `noUncheckedIndexedAccess`) |
| State | **Pinia** (setup-store style) |
| Build | **Vite 6** |
| Unit tests | **Vitest** + `@vue/test-utils` + `happy-dom` |
| E2E tests | **Playwright** |
| Lint / format | **ESLint 9** (flat config) + **Prettier** |

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

## Scripts

| Script | What it does |
|--------|--------------|
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Type-check (vue-tsc) + production build |
| `npm run preview` | Serve the production build |
| `npm run type-check` | TypeScript check only |
| `npm run test:unit` | Vitest in watch mode |
| `npm run test:unit:run` | Vitest, single run |
| `npm run test:e2e` | Playwright functional E2E (auto-builds and serves preview) |
| `npm run test:e2e:install` | Install Playwright browsers |
| `npm run test:visual` | Playwright visual regression against checked-in baselines |
| `npm run test:visual:update` | Regenerate visual baselines after intentional UI changes |
| `npm run lint` | ESLint with `--fix` |
| `npm run lint:check` | ESLint, zero warnings (used in CI) |
| `npm run format` | Prettier write |
| `npm run verify` | lint:check → type-check → unit tests → build |

## How the game works

1. On load, the **horse pool of 20** is generated. Each horse has a stable id,
   a unique color, a name, and a condition score between 1 and 100.
2. **GENERATE PROGRAM** builds a 6-round program. Each round picks 10 random
   horses from the pool and assigns a fixed distance:
   1200m, 1400m, 1600m, 1800m, 2000m, 2200m.
3. **START** runs the program **one round at a time**. The button doubles as
   PAUSE / RESUME mid-race.
4. As each round finishes, its results appear in the **Results** panel,
   sorted by finish time.
5. When the 6th round completes, the button reads **FINISHED**.

## Project structure

```
src/
├── components/        Presentational + thin container components
│   ├── AppHeader.vue
│   ├── HorseList.vue
│   ├── RaceTrack.vue
│   ├── RaceLane.vue
│   ├── ProgramPanel.vue
│   └── ResultsPanel.vue
├── composables/
│   └── useRaceEngine.ts   RAF-driven animation + result recording
├── stores/
│   ├── horses.ts          The 20-horse pool
│   └── race.ts            Race state machine (idle/running/paused/completed)
├── utils/
│   ├── random.ts          Sampling helpers, mockable in tests
│   └── race-calculator.ts Pure finish-time formula
├── constants/race.ts      Tunables (distances, palette, names, scaling)
├── types/index.ts         Domain types
├── App.vue                Layout + composable mount
└── main.ts                Bootstrap

tests/
├── unit/                  Vitest specs (utils, stores, components)
└── e2e/                   Playwright specs (full user flows)
```

### Architecture notes

- **Store split** — `horses` and `race` are intentionally separate so each
  has a single concern. The race store consults the horses store only when
  generating a program.
- **Race engine in a composable** — `useRaceEngine` owns the
  `requestAnimationFrame` loop and the per-horse progress map. The race
  store stays free of timing concerns and stays trivial to unit-test.
- **Pause-aware tick** — only frames during `status === 'running'`
  contribute to `elapsedMs`, so the same loop drives both racing and the
  short between-round transition without drift on pause.
- **Deterministic units** — `race-calculator` accepts an optional RNG so
  tests can pin the variance factor and assert ordering relationships.
- **`data-test`** — every interactive node has a `data-test` attribute and
  Playwright is configured via `testIdAttribute: 'data-test'`, so the same
  selector tokens work in unit and E2E tests.

## Test coverage

- **7** unit test files, **39** assertions covering: random helpers,
  ordinal formatter, the race-time formula, both stores, and two
  components (`HorseList`, `AppHeader`).
- **5** Playwright E2E scenarios: initial render, program generation,
  full sequential run with results, pause/resume, visible horse movement.
- **3** Playwright visual regression scenarios: initial state,
  post-generate state, fully-completed state. Determinism guaranteed by
  a seeded `Math.random` override installed before the page script runs.

Run everything before submitting:

```bash
npm run verify        # lint, types, unit tests, build
npm run test:e2e      # functional Playwright suite
npm run test:visual   # visual regression (platform-sensitive)
```

### Visual baselines

Visual baselines are platform-specific because OS font rendering and GPU
subpixel decisions differ. Baselines under
`tests/visual/__screenshots__/` are suffixed with the host platform
(`-win32`, `-darwin`, `-linux`). After a deliberate UI change:

```bash
npm run test:visual:update
git add tests/visual/__screenshots__
```

CI does **not** run visual tests on every PR for this reason. The
`.github/workflows/visual.yml` workflow is opt-in via the Actions tab and
can either verify against Linux baselines or regenerate them on demand.
