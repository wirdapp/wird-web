# CLAUDE.md

Wird web app: the public site plus the admin dashboard for the Wird Quran-reading contest
platform. The backend is a separate REST API.

Stack: Bun, Vite, strict TypeScript, React 19, React Router v7, TanStack Query, Axios,
Tailwind CSS v4 + shadcn/ui, react-hook-form + zod, i18next, Biome.

## Commands

```bash
bun dev              # http://localhost:3000
bun run check        # Biome lint + format check on src/ (check:fix applies fixes)
bun run typecheck
bun run build        # into build/
```

CI runs the last three on every PR. There are intentionally no automated tests: do not add test
files, runners or test dependencies.

## Conventions

- **Routes** are in `src/router.tsx`. A dashboard page has a loader returning an i18n `title` key
  and, to appear in the sidebar, an entry in `components/layout/sidebar/nav-main.tsx`.
- **API calls** live in `src/services/<domain>/`: `<domain>.service.ts` (class extending
  `BaseService`, exported as a singleton) and `queries.ts` (query keys and TanStack hooks that
  invalidate on success). Copy `services/groups/`.
- **Auth and contest**: `src/util/axios.ts` adds the token and refreshes it. The current contest id
  is the `currentContest` cookie.
- **Roles**: use the helpers in `src/util/roles.ts` (lower number = more privilege), with
  `useDashboardData()` for the current user. Gating is done in components, not in the router, so
  gate both the nav item and the page.
- **Translations**: Arabic is the default, English second. All
  `src/data/translations/*.i18n.{ar,en}` files are merged into ONE namespace, so a duplicate key
  silently overrides an earlier one. Add every key in both languages; new files must be registered
  in `translations/index.js`.
- **RTL first**: use logical Tailwind classes (`ms-`, `pe-`, `start-`, `text-start`), not
  left/right ones, and check new UI in both languages.
- **Suppressions** (`biome-ignore`) always state a reason.

## Environment

Variables are listed in the committed `.env.development` / `.env.production`; deploys set them in
`.github/workflows/deploy-*.yml`. `.env.development` overrides `.env.local`, so put local overrides
in `.env.development.local`.
