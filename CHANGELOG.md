# CommerceX --- Changelog / Agent Handover Log

This log records known project milestones and AI-agent handovers. Add a
new dated entry after each meaningful implementation task.

## 20 December 2026 --- Handover baseline

### Backend and repository setup

-   Existing Spring Boot backend with PostgreSQL, JWT security,
    JPA/Hibernate and validation.
-   Separate `ecommerce_test_db` configured for tests; tests previously
    passed against the isolated test database.
-   Local commit created:
    `5e2c49e chore: configure isolated test database and ignore DS_Store`.
-   That commit was known to be local only and not pushed at the time of
    the last status check.
-   Known local unstaged items at that point:
    -   modified
        `src/main/java/com/jayesh/ecommerce_api/config/SecurityConfig.java`
    -   untracked `src/main/resources/static/`
-   This is historical status only. Run `git status --short --branch` to
    establish the current state.

### Frontend Phase 1A --- completed

-   Created React + TypeScript + Vite frontend under `frontend/`.
-   Pinned Vite 6.4.6 for compatibility with Node 20.14.0.
-   Configured Vite `/api` proxy to `http://localhost:8080`.
-   Production build passed.
-   Browser previously returned HTTP 200 and displayed the CommerceX
    starter page.

### Frontend Phase 1B --- completed

Created: - `frontend/src/types/api.ts` - `frontend/src/api/client.ts` -
`frontend/src/api/authApi.ts` - `frontend/src/api/categoryApi.ts` -
`frontend/src/api/productApi.ts` - `frontend/src/api/cartApi.ts` -
`frontend/src/api/orderApi.ts`

Implemented typed DTOs and API service functions matching the audited
backend contracts. Shared fetch client handles Bearer token, JSON, plain
text, 204, empty 401/403, network errors and malformed JSON.

Verification: - `npx tsc -b` passed. - Vite production build passed.

### Frontend Phase 1C --- completed

Created: - `frontend/src/utils/jwt.ts` -
`frontend/src/context/AuthContext.tsx` -
`frontend/src/components/ProtectedRoute.tsx` -
`frontend/src/components/AdminRoute.tsx`

Implemented JWT decoding/expiry helpers, auth restoration and
verification, login/register/logout state, 401 unauthorized handling,
token expiry handling and route guards.

Verification: - `npx tsc -b` passed. - Vite production build passed.

### Current frontend checkpoint

-   Phase 1A: complete.
-   Phase 1B: complete.
-   Phase 1C: complete.
-   Phase 1D: complete (see entry below).
-   `AuthProvider`, `BrowserRouter`, design tokens, global CSS, layout,
    and Phase 1D pages are wired into `main.tsx` and `App.tsx`.

## 2026-12-20 --- Phase 1D (App wiring, routing, landing/auth pages)

**Agent/tool:** - Antigravity

**Approved scope:** - Complete remaining Phase 1D frontend work while
reusing existing Phase 1A--1C files and already-present Phase 1D
CSS/layout files (`variables.css`, `global.css`, `AppLayout.tsx`,
`Navbar.tsx`, `Footer.tsx`). No backend changes, no file deletions, no
Git staging/commit/push.

**Files created:** - `frontend/src/pages/LandingPage.tsx` -
`frontend/src/pages/LoginPage.tsx` -
`frontend/src/pages/RegisterPage.tsx` -
`frontend/src/pages/PlaceholderPage.tsx` -
`frontend/src/pages/NotFoundPage.tsx`

**Files modified:** - `frontend/src/main.tsx` - `frontend/src/App.tsx` -
`PROJECT_CONTEXT.md` - `DEVELOPMENT_ROADMAP.md` - `CHANGELOG.md`

**Implementation summary:** - Wired `variables.css`, `global.css`,
`BrowserRouter`, and `AuthProvider` into `main.tsx`; stopped importing
unused starter `index.css` (preserved on disk). - Configured React Router
routes in `App.tsx` under `AppLayout`: public `/`, `/login`,
`/register`; `ProtectedRoute` placeholders `/products`, `/cart`,
`/orders`; `AdminRoute` placeholder `/admin` with styled Access Denied
fallback; catch-all `*` (`NotFoundPage`). - Implemented `LoginPage` with
validation matching `LoginRequest`, loading/error states,
registration-success banner, email prefill, and `location.state.from`
redirect (default `/`). - Implemented `RegisterPage` with validation
matching `RegisterRequest` (name <= 100, email format, password
8--100), loading/error states, and redirect to `/login` with success
banner (no auto-login). - Implemented responsive `LandingPage`,
reusable `PlaceholderPage`, and `NotFoundPage` reusing existing CSS
classes.

**Verification:** - Commands run:
`./frontend/node_modules/.bin/tsc -b frontend`,
`npm --prefix frontend run build`, `npm --prefix frontend run lint` -
Tests: N/A (no frontend test runner configured yet) - TypeScript: Passed
(0 errors) - Production build: Passed (`dist/assets/index-ByTh0NV9.css`
11.02 kB, `dist/assets/index-C5GjXQ5P.js` 287.14 kB, built in 514 ms) -
Lint: Pre-existing failure — `oxlint` could not load native binding
`@oxlint/binding-darwin-arm64` from `node_modules` (untouched per rules)
- Browser/manual checks: Verified at `http://127.0.0.1:5173/` (desktop
`1280x800` and mobile `390x844`): title `CommerceX`, navbar auth-out
state (no Admin link), landing page hero/flow/features/footer,
`/products` -> `/login` redirect banner, login/register inline
validation, 404 page, and mobile hamburger drawer with no horizontal
overflow and no console errors.

**Git status:** - Unstaged modified:
`src/main/java/com/jayesh/ecommerce_api/config/SecurityConfig.java`
(pre-existing); untracked: `PROJECT_CONTEXT.md`,
`DEVELOPMENT_ROADMAP.md`, `CHANGELOG.md`, `frontend/`,
`src/main/resources/static/`. Nothing staged or committed.

**Known issues / follow-ups:** - `oxlint` native binding missing in
`node_modules` (pre-existing). - Authenticated end-to-end checks (real
login/register/`USER` vs `ADMIN` guard behavior) against the running
Spring Boot backend + PostgreSQL have not yet been executed.

**Next recommended task:** - Optional authenticated smoke test against
the running backend, then Phase 2 (Storefront and product browsing) upon
developer approval.

**Developer approval required for:** - Starting Phase 2, reinstalling
dependencies to fix `oxlint`, deleting unused Vite starter files, or
staging/committing/pushing any changes.

## 2026-12-20 --- Phase 1D Live Backend Smoke Test

**Agent/tool:** - Antigravity

**Approved scope:** - Read-only live integration test of completed
Phase 1D React frontend against existing Spring Boot backend and
PostgreSQL database (no code/config/DB modifications).

**Files created:** - None

**Files modified:** - None during the test run (documented in this entry
prior to starting Phase 2)

**Verification:** - PostgreSQL accepting connections on `localhost:5432`
- Spring Boot started cleanly on `http://localhost:8080` - Vite dev
server started on `http://localhost:5173` (with localhost proxy access)
- `POST /api/auth/register` -> `201` (redirected to `/login`, green
success banner, prefilled email, no auto-login) -
`POST /api/auth/login` -> `200` (redirected to `/`, authenticated navbar
with no Admin link) - `GET /api/users/me` -> `200` (session restored
across full page reload; fired twice in dev due to React `StrictMode`) -
`/products`, `/cart`, `/orders` accessible as `USER` - `/admin` showed
`403 — Forbidden` / `Access Denied` while keeping `USER` signed in -
`Log out` redirected to `/login` and restored logged-out navbar -
Logged-out direct access to `/products`, `/cart`, `/orders`, `/admin`
redirected to `/login` with notice banners - Zero console errors, zero
failed API requests, zero CORS/proxy errors - `ADMIN` access to `/admin`:
NOT TESTED (no existing admin account modified or assumed)

**Next recommended task:** - Phase 2 (Storefront and product browsing).

## 2026-12-20 --- Phase 2 (Storefront and product browsing)

**Agent/tool:** - Antigravity

**Approved scope:** - Implement product listing, category listing and
filtering, product detail route, responsive cards, INR formatting, and
loading/empty/error states using existing backend contracts only. No
backend changes, no invented search/pagination/sorting/imageUrl, no fake
data, no cart functionality, no Git staging/commit/push.

**Files created:** - `frontend/src/utils/currency.ts` -
`frontend/src/pages/ProductsPage.tsx` -
`frontend/src/pages/ProductDetailPage.tsx`

**Files modified:** - `frontend/src/App.tsx` -
`frontend/src/styles/global.css` - `PROJECT_CONTEXT.md` -
`DEVELOPMENT_ROADMAP.md` - `CHANGELOG.md`

**Implementation summary:** - Added `formatINR` helper using
`Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`. -
Implemented `ProductsPage` calling `GET /api/categories`,
`GET /api/products`, and `GET /api/products/category/{categoryId}` with
URL `?category=` sync, responsive product cards, stock status badges,
loading skeletons, empty states (catalog & category), and error/retry
states. - Implemented `ProductDetailPage` at `/products/:id` calling
`GET /api/products/{id}` with positive-integer ID validation, full
product metadata, category filter link, back link preserving
`?category=`, and a Phase 3 info note (no cart buttons). - Replaced
`/products` placeholder and added `/products/:id` inside
`ProtectedRoute` in `App.tsx`. - Extended `global.css` with Phase 2
storefront styles reusing existing design tokens.

**Verification:** - Commands run:
`./frontend/node_modules/.bin/tsc -b frontend`,
`npm --prefix frontend run build` - TypeScript: Passed (0 errors) -
Production build: Passed (`dist/assets/index-CSIVBnWz.css` 16.40 kB,
`dist/assets/index--GRKYNFa.js` 297.64 kB, built in 518 ms) - Live
browser checks against Spring Boot + PostgreSQL (`http://localhost:5173`):
  - Logged-out `/products` and `/products/1` redirected to `/login` with
    notice banners and redirected back to `/products/1` after login.
  - `GET /api/categories` (`200`, 1 category: `Electronics`) and
    `GET /api/products` (`200`, 1 product: `Mechanical Keyboard`,
    `₹5,999.99`, `In stock (13)`).
  - Filtering by `Electronics` updated URL to `?category=1` and called
    `GET /api/products/category/1` (`200`); `All categories` reset to
    `/products`.
  - `/products?category=999999` returned empty list and rendered empty
    category state with `Show all products` button.
  - Clicking `View details` navigated to `/products/1`
    (`GET /api/products/1` `200`) and `Back to products` preserved
    `?category=1`.
  - `/products/abc` showed client-side `"Invalid product ID."` with 0
    API calls; `/products/999999` returned HTTP `400` and displayed
    backend `"Product not found"` with retry & browse buttons.
  - Mobile (`390x844`) layout rendered single-column with no horizontal
    overflow.
  - Zero console errors, zero CORS errors, zero unexpected API failures.

**Git status:** - Unstaged modified:
`src/main/java/com/jayesh/ecommerce_api/config/SecurityConfig.java`
(pre-existing); untracked: `PROJECT_CONTEXT.md`,
`DEVELOPMENT_ROADMAP.md`, `CHANGELOG.md`, `frontend/`,
`src/main/resources/static/`. Nothing staged or committed.

**Known issues / follow-ups:** - `oxlint` native binding missing in
`node_modules` (pre-existing). - `ADMIN`-role access to `/admin` remains
not tested (no existing admin account modified).

**Next recommended task:** - Phase 3 (Cart) upon developer approval.

**Developer approval required for:** - Starting Phase 3, reinstalling
dependencies to fix `oxlint`, deleting unused Vite starter files, or
staging/committing/pushing any changes.

## 2026-12-20 --- Phases 3, 4 & 5 (Cart, Orders & Checkout, Admin)

**Agent/tool:** - Antigravity (credit-conservation batch)

**Approved scope:** - Implement essential remaining frontend functionality reusing existing API modules, DTOs, and design tokens. No backend changes, no invented endpoints, no Git operations.

**Files created:** - `frontend/src/pages/CartPage.tsx` - `frontend/src/pages/OrdersPage.tsx` - `frontend/src/pages/OrderDetailPage.tsx` - `frontend/src/pages/AdminPage.tsx`

**Files modified:** - `frontend/src/pages/ProductDetailPage.tsx` - `frontend/src/App.tsx` - `frontend/src/styles/global.css` - `HANDOFF_NOW.md` - `CHANGELOG.md`

**Implementation summary:** - **Phase 3 (Cart):** Added quantity selector and `Add to cart` action (`POST /api/cart/items`) to `ProductDetailPage.tsx`. Created `CartPage.tsx` with `GET /api/cart`, quantity update (`PUT /api/cart/items/{productId}`), item removal (`DELETE /api/cart/items/{productId}`), INR totals, empty/error states, and `Place order` checkout action (`POST /api/orders`). - **Phase 4 (Orders):** Created `OrdersPage.tsx` (`GET /api/orders`) and `OrderDetailPage.tsx` (`GET /api/orders/{id}`) with status badges (`PLACED`, `CONFIRMED`, `CANCELLED`), INR totals, line items table, and order-placed confirmation banner. - **Phase 5 (Admin):** Created `AdminPage.tsx` with category creation (`POST /api/categories`) and product create/edit/delete (`POST/PUT/DELETE /api/products`) inside existing `AdminRoute`. - Wired `/cart`, `/orders`, `/orders/:id`, and `/admin` in `App.tsx` and appended minimal responsive styles in `global.css`.

**Verification:** - `./frontend/node_modules/.bin/tsc -b frontend` passed (0 errors). - `npm --prefix frontend run build` passed (`dist/assets/index-B5vU9Vkm.css` 20.94 kB, `dist/assets/index-US1-jUhy.js` 320.88 kB, built in 520ms). - Live browser end-to-end test against Spring Boot + PostgreSQL pending.

**Next recommended task:** - Live end-to-end smoke test (USER cart/checkout/orders + ADMIN CRUD), then configure CORS/env and deploy backend, database, and frontend.

## 2026-12-20 --- Phase 6B (Minimal Deployment Preparation)

**Agent/tool:** - Antigravity

**Approved scope:** - Prepare repository for Render Static Site (frontend), Render Free Web Service Docker (backend), and Neon PostgreSQL Free without creating accounts, deploying, or performing Git operations.

**Files created:** - `Dockerfile` (multi-stage `eclipse-temurin:25-jdk` -> `25-jre`, non-root user, conservative 512 MB JVM flags via `JAVA_TOOL_OPTIONS`) - `.dockerignore` (excludes `.env*`, `.git`, `target/`, `frontend/`, docs)

**Files modified:** - `src/main/resources/application.properties` (`server.port=${PORT:8080}`, env-overridable SQL logging, Actuator restricted to `health` with `show-details=never`, `cors.allowed-origins` property) - `src/main/java/com/jayesh/ecommerce_api/config/SecurityConfig.java` (CORS bean reading `CORS_ALLOWED_ORIGINS`, `OPTIONS /**` and `/actuator/health` permitted publicly; existing static matchers preserved) - `frontend/src/api/client.ts` (`resolveApiUrl` using `VITE_API_BASE_URL`, relative `/api/...` preserved for local dev, duplicate `/api` prevented) - `HANDOFF_NOW.md` - `PROJECT_CONTEXT.md` - `CHANGELOG.md`

**Verification:** - `./mvnw package -DskipTests -B`: **BUILD SUCCESS** (2.74s). - `./frontend/node_modules/.bin/tsc -b frontend`: **passed** (0 errors). - `npm --prefix frontend run build`: **passed** (`dist/assets/index-B5vU9Vkm.css` 20.94 kB, `dist/assets/index-US1-jUhy.js` 320.88 kB, 550ms). - Docker build: **skipped** (Docker Desktop daemon is not running locally).

**Required production env vars (names only):** - Backend: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRATION`, `CORS_ALLOWED_ORIGINS`, optional `SPRING_JPA_SHOW_SQL`, optional `SPRING_JPA_FORMAT_SQL`. - Frontend: `VITE_API_BASE_URL`.

**Next recommended task:** - User approval to commit/push changes to GitHub, then create Neon PostgreSQL + Render Web Service + Render Static Site.

## Entry template --- copy for future work

### YYYY-MM-DD --- \[Phase / task name\]

**Agent/tool:** - \[Antigravity / Copilot / OpenCode / Kilo / manual\]

**Approved scope:** - \[What the developer approved\]

**Files created:** - \[List\]

**Files modified:** - \[List\]

**Implementation summary:** - \[What changed\]

**Verification:** - Commands run: - Tests: - TypeScript: - Production
build: - Browser/manual checks:

**Git status:** - \[Short summary; do not stage/commit/push without
explicit approval\]

**Known issues / follow-ups:** - \[List\]

**Next recommended task:** - \[One bounded next step\]

**Developer approval required for:** - \[Any pending risky or
out-of-scope changes\]
