# CLAUDE.md

Wird web app: the public site plus the admin dashboard for the Wird Quran-reading contest
platform (contests, participants, groups, leaderboards, criteria, results/exports). The backend
is a separate REST API.

## Stack

Bun, Vite 7, TypeScript (`strict`), React 19, React Router v7 (`createBrowserRouter` in
`src/router.tsx`), TanStack Query v5, Axios, Tailwind CSS v4 + shadcn/ui (`base-nova` style, RTL
enabled in `components.json`) built on Radix and Base UI, react-hook-form + zod, recharts,
i18next (Arabic default, English), sonner (toasts), Biome (lint + format).

## Commands

```bash
bun install
bun dev              # Vite dev server on http://localhost:3000 (opens the browser)
bun run check        # Biome lint + format check on src/ (errors only). CI runs this
bun run check:fix    # Same, but applies fixes
bun run typecheck    # tsc --noEmit. CI runs this
bun run build        # Production build into build/. CI runs this
bun run build:dev    # Build with --mode development
bun run preview      # Serve the production build
```

CI (`.github/workflows/ci.yml`) runs `bun run check`, `bunx tsc --noEmit` and `bun run build` on
every PR. Run all three before pushing.

## No tests

This project intentionally has no automated tests. Do not add test files, a test runner or test
dependencies. Verify changes with `check`, `typecheck`, `build` and by using the app.

## Code style (Biome, `biome.json`)

Tabs, double quotes, semicolons, line width 100. Imports are auto-organized.
`noExplicitAny` is a warning, not an error: prefer real types, and when `any` is unavoidable add
`// biome-ignore lint/suspicious/noExplicitAny: <reason>`. Same pattern for other suppressions
(always give a reason). Biome only covers `src/`.

## Source layout (`src/`)

```
router.tsx            All routes
index.jsx, App.jsx    Entry point, providers (AppProviders, Helmet, i18n, RouterProvider)
i18n.js               i18next setup
pages/public/         Public route pages (help, policy, password reset, ...)
components/
  ui/                 shadcn primitives (add with the shadcn CLI, see components.json)
  layout/             DashboardLayout, DashboardDataProvider, sidebar/ (app-sidebar, nav-main)
  providers/          AppProviders (React Query, Google OAuth)
  shared/, public/    Shared widgets, public-site components
  Competition/ Groups/ users/ ContestCriteria/ contest-results/ leaderboard/ Home/ ...
                      One folder per dashboard feature
services/<domain>/    <domain>.service.ts (API calls) + queries.ts (TanStack hooks)
services/base.service.ts   BaseService
util/                 axios.ts, roles.ts, routes-data.ts (useDashboardData, usePageTitle)
ui/                   MainLayout (RTL direction, toaster), error boundary, 404, animated-page
hooks/ lib/ types/ data/ styles/ assets/
data/translations/    i18n strings
```

Path aliases (`vite.config.ts` + `tsconfig.json`): `@/*` and `components/*`, `services/*`,
`util/*`, `hooks/*`, `ui/*`, `styles/*`, `data/*`, `types/*`, `lib/*`, `assets/*`. Many files use
relative imports; match the file you are editing. shadcn components use `@/components/ui/...`.

## Services and data fetching

Each domain in `src/services/<domain>/` has:

- `<domain>.service.ts`: a class extending `BaseService`, exported as a singleton
  (`export const GroupsService = new GroupsServiceClass()`). Methods call `this.axios` and return
  `data`. `this.getContestId(contestId?)` falls back to the current contest cookie.
- `queries.ts`: a query-key factory (`groupKeys.all/lists()/list(cid)/detail(cid, id)`) plus
  `useQuery`/`useMutation` hooks. Mutations invalidate the relevant keys in `onSuccess`.

Copy `services/groups/` when adding a domain. Shared types live in `src/types/`. Default query
options (5 min stale time, no refetch on focus, 1 retry) are in `src/lib/query-client.js`.

## API, auth and current contest

- `src/util/axios.ts`: one Axios instance, `baseURL = import.meta.env.VITE_API_URL`,
  `withCredentials`, `Accept-Language` follows the i18n language. The request interceptor adds
  `Authorization: Bearer <token>` except for the `SkipAuthHeader` endpoints (login, registration,
  token refresh, Google login). The response interceptor refreshes the token once on a
  `token_not_valid` 401/403, retries the request, and otherwise destroys the session and
  redirects to `/login?redirectTo=...`.
- Session (`src/services/auth/session.ts`) is a JSON cookie `wird-session` holding the access and
  refresh tokens and the cached user.
- The current contest id is the `currentContest` cookie (`services/contests/utils.ts`:
  `getCurrentContestId`, `changeCurrentContest`). Admin endpoints look like
  `/admin_panel/<contestId>/...`.
- `DashboardDataProvider` (wraps the `/dashboard` routes) redirects to login when logged out,
  loads the user, contests, current contest and notifications, and picks a valid current contest.

## Roles and gating

Backend roles are the numeric `Role` enum in `src/util/roles.ts` (lower number = more privilege:
owner 0, super admin 1, admin 2, member 3, read-only 4, pending 5, deactivated 6). Use the helpers
(`isOwner`, `isAtLeastSuperAdmin`, `isAtLeastAdmin`, ...), never compare numbers inline.

Get the role in a component with `const { currentUser, currentContest } = useDashboardData()`
(from `util/routes-data`). `currentUser.role` is the user's role in the current contest
(`currentContest.person_contest_role`). Gating is done in components, not in the router:
`DashboardLayout` shows a "forbidden" result unless the user is at least admin (the profile page
is exempt), the criteria nav item and page require at least super admin, and several features
hide controls by role. Gate both the nav item and the page.

## Adding a route / nav item

1. Create the page component under `src/components/<Feature>/`.
2. Add a child of the `dashboard` route in `src/router.tsx` with a title loader and an
   `errorElement`:
   `{ path: "foo", loader: (): RouteData => ({ title: "foo-title" }), element: <Foo />, errorElement: <ErrorBoundary /> }`.
   `title` is an i18n key; `DashboardLayout` renders `t(title)` in the header.
3. Add an entry to `menuItems` in `src/components/layout/sidebar/nav-main.tsx`
   (`{ to, icon, labelKey }`). Role-restricted items are rendered conditionally, as the criteria
   item is.
4. Add the label string in both languages (below). Public pages go under the `PublicLayout`
   branch of the router instead and live in `src/pages/public/`.

## Translations (i18n)

Arabic is the default and fallback; English is the second language. Language is chosen from
`?locale=`, then `localStorage` key `lang`, else `ar` (`src/i18n.js`). Use
`const { t } = useTranslation()` and `t("some-key")`.

Strings live in `src/data/translations/<name>.i18n.ar.(js|ts)` and `<name>.i18n.en.(js|ts)`
pairs, each a flat object. `src/data/translations/index.js` spreads ALL of them into a single
`translation` namespace per language. So keys are global: a duplicate key silently overrides an
earlier one (later spread wins). Search for the key in `data/translations` before adding it.

To add a string: put the same key in the `.ar` and `.en` file of the relevant pair. To add a new
pair, create both files and import and spread both in `index.js`. Nothing checks that ar and en
stay in sync, so do it by hand.

## Styling and RTL

Tailwind v4 is configured in CSS: `src/index.css` (`@import "tailwindcss"`, `@theme inline`,
brand colors as `--color-brand-*`, CSS variables for the shadcn theme). Use `cn()` from
`src/lib/utils.ts` to merge class names. Arabic is the default so the UI is RTL-first:
`MainLayout` sets `<html dir>` from `i18n.dir()`.

- Use logical utilities (`ms-*`/`me-*`, `ps-*`/`pe-*`, `start-*`/`end-*`, `text-start`), not
  `ml-`/`mr-`/`pl-`/`pr-`/`left-`/`right-`. The `tailwindcss-logical` plugin is loaded.
- Direction-dependent logic (chart axes, sheet side) uses `i18n.dir() === "rtl"`. Content that
  must stay LTR (date sliders, calendar) sets `dir="ltr"` explicitly.
- Always check new UI in both `ar` and `en`.

## Environment

Vite env files: `.env.development` (used by `bun dev`) and `.env.production` (used by build) are
committed with `VITE_API_URL` and an empty `VITE_GOOGLE_CLIENT_ID`. Variables:
`VITE_API_URL` (backend base URL) and `VITE_GOOGLE_CLIENT_ID` (Google login is disabled when
empty). Vite precedence puts `.env.development` above `.env.local`, so `.env.local` will NOT
override it in dev. Put local overrides in `.env.development.local` (gitignored). Deploys inject
these variables from GitHub environments (`.github/workflows/deploy-*.yml`).
