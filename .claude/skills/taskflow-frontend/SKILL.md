---
name: taskflow-frontend
description: Conventions for the TaskFlow React frontend (frontend/src). Use when adding or changing a page, component, route, dropdown, button, or API call in the frontend.
---

# TaskFlow frontend

Stack: React + TypeScript + Vite + Tailwind. Path alias `@/` = `frontend/src/`. Checks: `npm --prefix frontend run lint` (oxlint) and `npm --prefix frontend run build`. There is no frontend test suite.

## Where things live
- `src/pages/` one file per screen: LoginPage, SignupPage, CantLoginPage, HomePage, IssuePage, NotFoundPage.
- `src/components/auth/` shared auth-page parts (`AuthLayout`, `AuthHeading`, `AlertBanner`, `ZenWorkLogo`). New auth-style pages reuse `AuthLayout`.
- `src/components/layout/` TopBar, Sidebar, CreateIssueDialog, SettingsDialog, AccountMenu, Avatar.
- `src/components/issue/` issue-detail parts (Activity, StatusMenu, ResourceView).
- `src/components/ui/` primitives: `button.tsx` (shadcn `Button`, variants default/outline/secondary/ghost/link) and `picker.tsx`.
- `src/lib/api.ts` every backend call (one `request<T>` helper, base URL from `VITE_API_URL`, Bearer token, refresh on 401). Add new endpoints here as small exported functions; never call `fetch` from a component.
- `src/lib/router.tsx` the router. There is no react-router.

## Routing
- Routes are a fixed list in `ROUTES` plus `/issues/<KEY>`. Use `navigate(path, { replace })` and `<Link>` from `@/lib/router`.
- Unknown URLs resolve to `NOT_FOUND`. `App.tsx` picks the page from `useRoute()`.
- `/home` and `/issues/*` need a stored session (`hasSession()`); otherwise redirect to `/login`. Keep that guard when adding routes.

## UI rules
- Dropdowns use `Picker` from `components/ui/picker.tsx`, never a native `<select>`.
- Buttons use `Button` from `components/ui/button.tsx`.
- Colours already used: blue `#1868DB` (primary), text `#172B4D` / `#292A2E`, muted `#44546F` / `#5E6C84` / `#626F86`, border `#DCDFE4`. Reuse these before inventing new ones.
- Icons come from `lucide-react`.
- Dialogs close on Esc and on the X button and have `role="dialog"` (see CreateIssueDialog).
- Controls need an accessible name (`aria-label` or visible label) and must work with the keyboard.

## Making a change
- Change only what the task needs. Do not restyle other pages or touch the login guard, API helper or router unless asked.
- Keep the page's existing behaviour (validation, submit, redirects) unless the task says otherwise.
- Do not add a dependency for something Tailwind or the existing components already do.
