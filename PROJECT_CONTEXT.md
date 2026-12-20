# CommerceX --- Project Context

**Last handover update:** 20 December 2026\
**Project root on the developer's Mac:**
`/Users/jay/Documents/JAVA/Projects/ecommerce-api`\
**Backend repository:**
`https://github.com/jayesh-pandharkar/e-commerce-api.git`\
**Branch:** `main`

> This document is a handover based on the latest known project status.
> The receiving agent must inspect the actual repository before changing
> anything. If source code and this document disagree, the source code
> is authoritative.

## 1. Project overview

CommerceX is a portfolio e-commerce application. It has an existing
Spring Boot backend and a React + TypeScript frontend being built in a
`frontend/` directory.

The goal is a reliable, recruiter-ready full-stack project that the
developer can explain in interviews. Work should be incremental, tested,
and beginner-friendly.

## 2. Developer environment

-   macOS MacBook Air with 8 GB RAM
-   JDK 25.0.2
-   Spring Boot 4.1.0
-   PostgreSQL 17
-   Node.js 20.14.0
-   npm 10.7.0
-   Docker 29.3.1
-   IntelliJ IDEA and Antigravity; VS Code / GitHub Copilot may also be
    used
-   Frontend uses Vite 6.4.6 because Vite 8 / Rolldown initially failed
    on this Node version

Prefer cloud AI models rather than large local LLMs because the machine
has 8 GB RAM.

## 3. Backend technology and architecture

Known backend stack:

-   Java 25
-   Spring Boot 4.1.0
-   Spring Security with stateless JWT authentication
-   Spring Data JPA / Hibernate
-   PostgreSQL 17
-   Jakarta Validation
-   Lombok
-   JJWT 0.12.6
-   Actuator
-   Maven

Main application configuration imports an optional local `.env` file:
`spring.config.import=optional:file:.env[.properties]`

The `.env` file is gitignored. Never print, expose, copy into
documentation, or commit secrets from it.

### Authentication and authorization

-   Registration and login are public.
-   Protected endpoints require a Bearer JWT.
-   User and ADMIN roles exist.
-   Admin-only product/category mutations are protected.
-   A normal USER receiving 403 from an admin endpoint should remain
    logged in; 403 must not be treated as a global logout.
-   The frontend client was designed to trigger its unauthorized handler
    on 401, not 403.

### Backend endpoint contract audited previously

These are the known API contracts. Verify against source code before
changing or relying on them.

**Authentication** - `POST /api/auth/register` --- public; request
`{name,email,password}`; returns `UserResponse`. -
`POST /api/auth/login` --- public; request `{email,password}`; returns
`LoginResponse` containing `{token,tokenType}`; token type is
`"Bearer"`. - `GET /api/users/me` --- authenticated; returns plain text
similar to `"Authenticated user: <email>"`.

**Categories** - `GET /api/categories` - `GET /api/categories/{id}` -
`POST /api/categories` --- ADMIN only - Category response `{id,name}`;
create request `{name}`. - No category PUT/DELETE endpoint was
identified.

**Products** - `GET /api/products` - `GET /api/products/{id}` -
`GET /api/products/category/{categoryId}` - `POST /api/products` ---
ADMIN only - `PUT /api/products/{id}` --- ADMIN only -
`DELETE /api/products/{id}` --- ADMIN only - Product request
`{name,description?,price,stock,categoryId}`. - Product response
`{id,name,description,price,stock,categoryId,categoryName}`. - No
`imageUrl`, pagination, sorting, or search fields were identified in the
audited contract.

**Cart** - `GET /api/cart` - `POST /api/cart/items` --- request
`{productId,quantity}` - `PUT /api/cart/items/{productId}` --- request
`{quantity}` - `DELETE /api/cart/items/{productId}` --- returns 204 No
Content - Authenticated endpoints.

**Orders** - `POST /api/orders` --- no request body; creates an order
from the current user's cart, validates stock, decrements stock and
clears the cart. - `GET /api/orders` - `GET /api/orders/{id}` ---
authenticated; owner-only. - Known statuses: `PLACED`, `CONFIRMED`,
`CANCELLED`. - Order response shape:
`{orderId,userId,totalAmount,status,createdAt,items}`.

### Error handling and security notes

-   `GlobalExceptionHandler` returns JSON shaped like
    `{timestamp,status,error,message,path}` for handled application
    errors.
-   Spring Security 401/403 responses may have an empty body because a
    custom authentication entry point was not identified.
-   No CORS configuration was identified. Local Vite development uses a
    proxy to the backend.
-   Verify current `SecurityConfig` before changing matchers or
    authorization rules.

## 4. Frontend technology and architecture

Frontend directory:
`/Users/jay/Documents/JAVA/Projects/ecommerce-api/frontend`

Known stack: - React 19.3.1 - React DOM 19.3.1 - TypeScript - Vite
6.4.6 - React Router DOM 7.18.8 - Native `fetch` (no Axios) - Plain CSS
planned - INR currency formatting planned - Vite `/api` proxy target:
`http://localhost:8080`

Vite development URL previously used: `http://127.0.0.1:5173/`

The dev server may no longer be running; check before assuming it is
available.

## 5. Frontend work completed

### Phase 1A --- scaffold

Created the Vite React TypeScript frontend, configuration, package
files, starter source files, README, public assets and `.gitignore`.

The stack was pinned to Vite 6.4.6 for compatibility with Node 20.14.0.
Production build passed. The dev server previously returned HTTP 200 and
the page title was CommerceX.

### Phase 1B --- API foundation

Created: - `frontend/src/types/api.ts` - `frontend/src/api/client.ts` -
`frontend/src/api/authApi.ts` - `frontend/src/api/categoryApi.ts` -
`frontend/src/api/productApi.ts` - `frontend/src/api/cartApi.ts` -
`frontend/src/api/orderApi.ts`

The shared API client supports: - Bearer token from localStorage - JSON
request/response handling - `ApiError` - empty 401/403 responses - 204
No Content - plain-text responses - network and malformed JSON errors -
an unauthorized handler invoked for 401 only

The token storage key is `commercex_token`.

TypeScript strict check (`tsc -b`) and Vite production build passed.

### Phase 1C --- authentication foundation

Created: - `frontend/src/utils/jwt.ts` -
`frontend/src/context/AuthContext.tsx` -
`frontend/src/components/ProtectedRoute.tsx` -
`frontend/src/components/AdminRoute.tsx`

Known behavior: - JWT decoding validates `sub`, role (`USER` or
`ADMIN`), `iat` and `exp`. - Client-side JWT decoding is for user
experience only; backend signature verification remains authoritative. -
AuthContext restores a token from localStorage and verifies it with
`GET /api/users/me`. - Malformed or expired tokens are cleared. - A
backend 401/403 during session verification clears the session. - If the
backend is temporarily unreachable (`status === 0`), a non-expired
session is retained. - Proactive token-expiration handling is
implemented. - Login stores the token; registration does not
automatically log the user in; logout clears the token. - ProtectedRoute
and AdminRoute support children and Outlet. - AdminRoute must not log
out a non-admin USER; it should show access denied or the configured
fallback.

TypeScript strict check and production build passed.

### Phase 1D --- application shell, routing and auth pages

Pre-existing Phase 1D files reused: - `frontend/src/styles/variables.css`
- `frontend/src/styles/global.css` -
`frontend/src/components/layout/AppLayout.tsx` -
`frontend/src/components/layout/Navbar.tsx` -
`frontend/src/components/layout/Footer.tsx`

Created: - `frontend/src/pages/LandingPage.tsx` -
`frontend/src/pages/LoginPage.tsx` -
`frontend/src/pages/RegisterPage.tsx` -
`frontend/src/pages/PlaceholderPage.tsx` -
`frontend/src/pages/NotFoundPage.tsx`

Modified: - `frontend/src/main.tsx` (imports `variables.css` and
`global.css`; wraps `App` with `BrowserRouter` and `AuthProvider`) -
`frontend/src/App.tsx` (configures public, `ProtectedRoute`,
`AdminRoute` with styled Access Denied fallback, and catch-all 404
routes under `AppLayout`)

Starter Vite files (`frontend/src/index.css`, `frontend/src/App.css`,
`frontend/src/assets/*`) are preserved untouched and no longer imported.

TypeScript strict check (`tsc -b`), Vite production build (`npm run
build`), and unauthenticated browser verification (landing, protected
redirect, form validation, 404, mobile drawer) passed. Note: `npm run
lint` (`oxlint`) currently fails due to a pre-existing missing native
binding (`@oxlint/binding-darwin-arm64`) in `node_modules`.

### Phase 2 --- storefront and product browsing

Created: - `frontend/src/utils/currency.ts` (INR formatting via
`Intl.NumberFormat('en-IN')`) - `frontend/src/pages/ProductsPage.tsx`
(`GET /api/categories`, `GET /api/products`,
`GET /api/products/category/{categoryId}`, URL `?category=` sync,
responsive cards, loading/empty/error states with retry) -
`frontend/src/pages/ProductDetailPage.tsx` (`GET /api/products/{id}`,
positive-integer ID guard, full details, INR price, stock status,
category & back navigation preserving `?category=`, Phase 3 info note)

Modified: - `frontend/src/App.tsx` (replaced `/products` placeholder
with `ProductsPage` and added protected `/products/:id` route) -
`frontend/src/styles/global.css` (added storefront, filter chips,
product cards, detail view, skeleton loaders, semantic status badges,
and responsive breakpoints using existing design tokens)

Strict scope preserved: no backend changes, no invented image URLs,
pagination, sorting, search, or fake products; no cart/checkout logic.

TypeScript strict check (`tsc -b`), Vite production build (`npm run
build`), and live browser verification against Spring Boot + PostgreSQL
passed.

## 6. Current known frontend status

Completed: Phase 1A, Phase 1B, Phase 1C, Phase 1D and Phase 2.

**Phase 1D is complete.** Implemented and wired: - Design tokens
(`frontend/src/styles/variables.css`) and global/responsive CSS
(`frontend/src/styles/global.css`) - Shared layout components
(`AppLayout.tsx`, `Navbar.tsx`, `Footer.tsx`) - `BrowserRouter`,
`AuthProvider`, and CSS imports wired into `frontend/src/main.tsx` -
React Router configuration in `frontend/src/App.tsx` - Landing page
(`frontend/src/pages/LandingPage.tsx`) - Login page
(`frontend/src/pages/LoginPage.tsx`) with validation matching
`LoginRequest`, loading/error states, and `location.state.from` redirect
(default `/`) - Registration page (`frontend/src/pages/RegisterPage.tsx`)
with validation matching `RegisterRequest`, loading/error states, and
redirect to `/login` with success message (no auto-login) - Protected
placeholder routes (`/products`, `/cart`, `/orders`), `AdminRoute`
placeholder route (`/admin`) with styled Access Denied fallback, and
404 page (`NotFoundPage.tsx`)

TypeScript strict check (`tsc -b`), Vite production build, and live
frontend-to-backend smoke testing against Spring Boot + PostgreSQL
passed (registration `201`, login `200`, JWT restoration via
`/api/users/me` `200`, `USER` route guards for `/products`, `/cart`,
`/orders`, `/admin` `403` Access Denied keeping user signed in, logout,
logged-out redirects, and zero console/API/CORS errors). Note:
`ADMIN`-role access to `/admin` was not tested because no existing
admin account was modified or assumed.

Phase 2 (**Storefront and product browsing**) is complete and verified
against the running Spring Boot + PostgreSQL backend (real catalog
listing, category filtering via `?category=`, empty-category handling,
product detail route preserving `?category=` on back navigation, invalid
and non-existent product ID error handling, INR formatting, protected
route redirects, mobile responsiveness, and zero console/CORS errors).

Next planned phase: **Phase 3 --- Cart**. Do not begin Phase 3 without
developer approval.

## 7. Existing static frontend --- preserve it

The project has pre-existing static frontend material under:
`src/main/resources/static/`

There were also local changes to `SecurityConfig.java` adding public
matchers for `/`, `/index.html`, `/style.css`, and `/app.js`.

**Do not delete or modify the static frontend or these SecurityConfig
matchers without explicit approval.** The static frontend is to be
retained as a reference until the React frontend is complete and tested.

## 8. Git and database state

Backend repository remote:
`https://github.com/jayesh-pandharkar/e-commerce-api.git`

Known local Git state at the last handover: - Branch `main`, previously
reported up to date with `origin/main`. - Local commit
`5e2c49e chore: configure isolated test database and ignore DS_Store`
was created locally and had not been pushed. - That commit included
`.gitignore`, main `application.properties`, and
`src/test/resources/application.properties`. - After that commit, known
pre-existing unstaged changes were: - modified
`src/main/java/com/jayesh/ecommerce_api/config/SecurityConfig.java` -
untracked `src/main/resources/static/` - No files were staged at that
point.

This Git state may have changed. Always run
`git status --short --branch` before any Git operation.

A separate PostgreSQL test database named `ecommerce_test_db` was
created and configured in test properties with create-drop. Tests passed
against the isolated test database; the development database was not
intended to be touched by tests. Verify configuration before running
tests.

## 9. Working rules for AI agents

1.  Treat the existing repository as the source of truth; inspect before
    editing.
2.  Work one phase or clearly scoped subtask at a time.
3.  Read this file and `DEVELOPMENT_ROADMAP.md` before starting.
4.  Do not recreate completed Phase 1A--1C work.
5.  Do not modify backend files during frontend-only phases unless
    explicitly authorized.
6.  Do not delete or modify `src/main/resources/static/` without
    explicit approval.
7.  Do not change dependencies or major architecture without explaining
    why and obtaining approval.
8.  Never stage, commit, push, rebase, reset, force-push, or rewrite Git
    history without explicit user approval.
9.  Never run destructive commands or database cleanup without explicit
    approval.
10. Never print or expose secrets; do not read out `.env` values.
11. Do not invent backend endpoints or DTO fields. Inspect the actual
    controllers and DTOs.
12. Run relevant checks after changes, including `npx tsc -b` and
    `npm run build` for frontend work.
13. Report files changed, commands run, test/build results, known issues
    and the next recommended step.
14. Explain important decisions in beginner-friendly language, without
    overwhelming the developer.
15. If a requirement is unclear, ask one focused question rather than
    making a risky assumption.

## 10. Immediate next step

Phases 1A–5 are implemented and the live customer end-to-end smoke test passed. Phase 6B (minimal deployment prep for **Render Static Site + Render Free Web Service Docker + Neon PostgreSQL Free**) is complete with local Maven, TypeScript, and Vite builds passing. Docker image build was skipped locally because the Docker daemon was not running.

**Required production environment variables (names only):**
- Render Backend: `DB_URL` (include `?sslmode=require` for Neon), `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRATION`, `CORS_ALLOWED_ORIGINS`, optional `SPRING_JPA_SHOW_SQL`, optional `SPRING_JPA_FORMAT_SQL` (`PORT` injected by Render).
- Render Frontend: `VITE_API_BASE_URL`.

Next step: upon developer approval, push to GitHub and deploy Neon PostgreSQL + Render services.
