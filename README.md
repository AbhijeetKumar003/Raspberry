# BudgetFlow

A personal finance dashboard for tracking income, expenses, and monthly budgets — built with
React 19, TypeScript, and Vite.

This is a rebuild of an earlier prototype (`Raspberry`) as a production-quality, deployment-ready
app: proper typing throughout, a real toolchain (ESLint, Prettier, Vitest), persisted state with
validation, and fixes for the bugs the prototype had (most notably, its "this month" totals
matched the calendar month but ignored the year, so _any_ October transaction counted, not just
this one).

## Features

- **Dashboard overview** — total balance, this month's income/expenses, savings rate, and a
  budget health score, plus a 6-month income vs. expenses trend, top expense categories, and
  budget-vs-actual charts
- **Transactions** — add, edit, delete, search, and filter by type
- **Budgets** — set a monthly limit per category and track spend against it, with a progress bar
  that shifts from success → warning → danger as you approach and exceed the limit
- **Accounts** — real email/password registration and sign-in with an optional "remember me";
  passwords are salted and hashed (SHA-256) before they're stored, and each account's data is
  kept separate
- **Light/dark theme** — respects the OS preference by default, remembers an explicit choice, and
  never flashes the wrong theme on load
- **Persistence** — everything is saved to `localStorage`, validated on read so corrupted or
  hand-edited data degrades gracefully instead of crashing the app
- **Accessible & responsive** — keyboard-operable modals, `aria` roles on custom controls, and a
  layout that adapts down to phone widths

There is no backend: this is a self-contained demo app. See
[Connecting a real backend](#connecting-a-real-backend) if you want to change that.

## Tech stack

| Layer      | Choice                                              |
| ---------- | --------------------------------------------------- |
| Framework  | React 19 + TypeScript (strict mode)                 |
| Build tool | Vite                                                |
| Routing    | React Router                                        |
| Charts     | Chart.js via react-chartjs-2                        |
| Animation  | Framer Motion                                       |
| Testing    | Vitest + React Testing Library                      |
| Linting    | ESLint (flat config) + typescript-eslint + jsx-a11y |
| Formatting | Prettier                                            |

## Getting started

Requires Node.js 20.19+ (see `.nvmrc`).

```bash
npm install
npm run dev
```

Open the printed local URL and select **Create one** to register a new account (name, email, and
a password of 6+ characters), or log in if you've already registered. There's no real backend —
accounts live in this browser's `localStorage`, salted and hashed rather than stored in plain
text (see [Connecting a real backend](#connecting-a-real-backend) for how to swap this for a real
API) — so accounts don't carry over between browsers or devices, and clearing site data resets
everything.

On first login, each account is seeded with a few months of sample transactions and budgets so
the dashboard isn't empty. Use "Add transaction" / "Add budget" to replace them with your own.

## Scripts

| Command                 | Description                                                                      |
| ----------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`           | Start the Vite dev server                                                        |
| `npm run build`         | Type-check, then build a production bundle to `dist/`                            |
| `npm run preview`       | Serve the production build locally                                               |
| `npm run typecheck`     | Type-check without emitting                                                      |
| `npm run lint`          | Lint the project                                                                 |
| `npm run lint:fix`      | Lint and auto-fix                                                                |
| `npm run format`        | Format the project with Prettier                                                 |
| `npm run format:check`  | Check formatting without writing                                                 |
| `npm run test`          | Run the test suite once                                                          |
| `npm run test:watch`    | Run tests in watch mode                                                          |
| `npm run test:coverage` | Run tests with a coverage report                                                 |
| `npm run validate`      | Everything above (typecheck → lint → format check → test → build) — what CI runs |

## Project structure

```
src/
  components/
    ui/            Generic building blocks (Button, Card, Modal, EmptyState, ...)
    layout/         App shell: sidebar, page header, route guards
    dashboard/      Overview cards, charts, month navigator
    transactions/   Transaction list, row, and add/edit form
    budgets/        Budget list, row, and add/edit form
  context/          React Context + reducer state: auth, theme, toasts, finance data
  lib/              Pure logic: calculations, formatting, validation, storage, sample data
  pages/            Route-level components (one per route)
  styles/           Global stylesheet and design tokens (CSS custom properties)
  test/             Vitest setup
public/              Static assets: icons, manifest, robots.txt, theme-init script
```

The `lib/` layer has no React dependency and is unit-tested directly (see
`src/lib/__tests__/`); components are tested with React Testing Library where their behavior is
worth locking in (form validation, auth flow).

## Configuration

Copy `.env.example` to `.env` (or `.env.local`) to override any of these — all are optional and
build-time only:

| Variable         | Default | Purpose                                                                |
| ---------------- | ------- | ---------------------------------------------------------------------- |
| `VITE_CURRENCY`  | `INR`   | ISO 4217 currency code used for money formatting                       |
| `VITE_LOCALE`    | `en-IN` | BCP 47 locale used for money/date formatting                           |
| `VITE_BASE_PATH` | `/`     | Sub-path the app is served from (e.g. `/BudgetFlow/` for GitHub Pages) |

## Deployment

The app builds to a static `dist/` folder and can be hosted anywhere that serves static files,
as long as unknown paths fall back to `index.html` (it's a client-routed single-page app).

**Vercel / Netlify** — `vercel.json` and `netlify.toml` are already set up (build command
`npm run build`, output `dist`, SPA fallback rewrite). Point either platform at this repo and it
should deploy with no extra configuration. A `public/_redirects` file is included as a Netlify
fallback too.

**GitHub Pages** — `.github/workflows/deploy-pages.yml` builds and deploys to Pages. It's set to
manual trigger (`workflow_dispatch`) by default; the workflow file has a comment showing how to
switch it to deploy on every push to `main`. It builds with `VITE_BASE_PATH` set to
`/<repo-name>/` automatically, matching how Pages serves project sites.

**Docker** — a multi-stage `Dockerfile` builds the app and serves it with nginx
(`nginx.conf` includes the SPA fallback and long-cache headers for hashed assets):

```bash
docker build -t budgetflow .
docker run -p 8080:80 budgetflow
```

**Any other static host** (S3 + CloudFront, Cloudflare Pages, Firebase Hosting, etc.) — run
`npm run build` and upload `dist/`, with a catch-all rewrite to `index.html`.

## Continuous integration

`.github/workflows/ci.yml` runs on every push and pull request to `main`: type-check, lint, format
check, test (with coverage), and build. The build output is uploaded as a workflow artifact.

## Connecting a real backend

Authentication and data persistence are both intentionally isolated so a real backend is a small,
contained change:

- **Auth** — replace the bodies of `signIn()` and `registerUser()` in `src/lib/authService.ts`
  with real API calls (and delete `src/lib/accountStore.ts` and `src/lib/passwordHash.ts`, which
  exist only to fake a backend client-side). Both functions must keep returning
  `Promise<Session>` (`{ email, name }`); nothing else in the app needs to change.
- **Data** — `src/context/FinanceProvider.tsx` currently reads/writes `localStorage` via
  `src/lib/storage.ts`. Swap its load/save logic for API calls (e.g. inside the existing
  `useEffect` and the reducer dispatch sites) to persist transactions and budgets server-side
  instead.

## License

MIT — see [LICENSE](./LICENSE).
