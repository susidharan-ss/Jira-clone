---
name: taskflow-auth
description: How sign-up, login, tokens, sessions and password recovery work in TaskFlow (backend and frontend). Use when touching auth endpoints, the login/signup/can't-log-in pages, tokens or route guards.
---

# Authentication

## Backend (`backend/app/api/v1/auth.py`, `services/auth.py`, `core/security.py`)
- Endpoints under `/api/v1/auth`: `register`, `login`, `refresh`, `logout`, `forgot-password`, `reset-password`, `verify-email`.
- Passwords are hashed with `hash_password` / checked with `verify_password` in `core/security.py`. Access and refresh tokens come from `create_access_token` / `create_refresh_token`; `decode_token` raises `TokenError` for a bad token.
- Sign-up and password recovery are rate-limited by `signup_rate_limit` and `recovery_rate_limit` in `core/rate_limit.py`.
- Protected routes take `CurrentUser` (`api/v1/deps.py`), which resolves the user from the Bearer token.

- Never log or return passwords or tokens.

## Frontend
- `frontend/src/lib/api.ts` has `login`, signup and recovery calls. `request()` sends `Authorization: Bearer <access token>` and refreshes once on a 401; if refresh fails it fires the session-expired event and `App.tsx` sends the user to `/login`.
- Tokens are stored in `localStorage` ("remember me") or `sessionStorage` under `access_token` / `refresh_token`, through `lib/auth.ts` (`storeTokens`, `getAccessToken`, `clearSession`, `hasSession`).
- `App.tsx` guards `/home` and `/issues/*` with `hasSession()`. Keep that guard when adding private routes.
- The three auth pages (`LoginPage`, `SignupPage`, `CantLoginPage`) share `components/auth/AuthLayout`. Match their validation messages and `AlertBanner` use when changing them.
