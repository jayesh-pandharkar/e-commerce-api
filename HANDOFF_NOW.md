# CommerceX — Current Project Handover

**Purpose:** Continue the existing CommerceX e-commerce portfolio project from its current state, conserve AI credits, finish essential functionality, and deploy it publicly.

**Handover prepared:** 20 December 2026  
**Project root:** `/Users/jay/Documents/JAVA/Projects/ecommerce-api`  
**Backend GitHub repository:** `https://github.com/jayesh-pandharkar/e-commerce-api.git`  
**Branch last reported:** `main`

> This handover is based on the latest project reports and conversation context. Before editing, inspect the actual repository and current Git status. The status below is the last reported status, not a guarantee that nothing has changed since.

---

## 1. Immediate instructions for the new agent

1. Open the existing project folder. **Do not create a new project or scaffold another backend/frontend.**
2. Read this file and the existing `PROJECT_CONTEXT.md`, `DEVELOPMENT_ROADMAP.md`, and `CHANGELOG.md`.
3. Inspect the current Git status and project structure. Do not read or print `.env` or any secret values.
4. Confirm that Phase 1D is complete and live integration smoke testing passed.
5. **Resume at Phase 2: Storefront and Product Browsing.** Phase 2 has been approved by the user but implementation had not yet started in the latest confirmed state.
6. Work in credit-conservation mode: one focused implementation prompt per phase, reuse existing code, avoid repeated audits and cosmetic work, run essential checks, and report blockers rather than retrying expensively.
7. Do not stage, commit, push, reset, rebase, force-push, or perform other Git operations without explicit user approval.

## 2. Project and environment

CommerceX is a portfolio e-commerce application.

### Backend
- Java 25.0.2
- Spring Boot 4.1.0
- Spring Security with stateless JWT authentication
- Spring Data JPA / Hibernate
- PostgreSQL 17
- Jakarta Validation
- Lombok
- JJWT 0.12.6
- Actuator
- Maven wrapper (`./mvnw`)

### Frontend
- React 19.3.1
- React DOM 19.3.1
- TypeScript ~5.8.3
- Vite 6.4.6
- React Router DOM 7.18.8
- Native `fetch` API; no Axios
- Plain CSS / existing design system
- Vite `/api` proxy to `http://localhost:8080`

### Local environment last reported
- macOS MacBook Air, 8 GB RAM
- JDK 25.0.2
- Node 20.14.0, npm 10.7.0
- PostgreSQL 17, normally `localhost:5432`
- Docker 29.3.1

Avoid recommending large local LLMs as the primary coding solution because of the 8 GB RAM machine and the user's limited AI credits/budget.

## 3. Completed work — do not rebuild

### Backend foundation
- Spring Boot backend and PostgreSQL integration.
- User registration and login.
- Password hashing.
- JWT authentication and stateless Spring Security.
- User/admin role checks.
- Product, category, cart, and order APIs.
- Global exception handling.
- Separate PostgreSQL test database `ecommerce_test_db`; test configuration uses `create-drop`.
- `.env` is gitignored. Main application properties import it optionally using `spring.config.import=optional:file:.env[.properties]`.
- Never print `.env` or secrets.

### Frontend Phase 1A — scaffold
- React + TypeScript + Vite frontend created under `frontend/`.
- Vite `/api` proxy configured to Spring Boot at port 8080.
- Vite 6.4.6 pinned because Vite 8/Rolldown did not work with the installed Node 20.14.0 environment.
- Production build passed.

### Frontend Phase 1B — API foundation
Existing files include:
- `frontend/src/types/api.ts`
- `frontend/src/api/client.ts`
- `frontend/src/api/authApi.ts`
- `frontend/src/api/categoryApi.ts`
- `frontend/src/api/productApi.ts`
- `frontend/src/api/cartApi.ts`
- `frontend/src/api/orderApi.ts`

Typed DTOs match backend Java records. Shared fetch client handles bearer token, JSON/plain-text/204 responses, API errors, network errors, malformed JSON, and 401 unauthorized handling.

### Frontend Phase 1C — authentication foundation
Existing files include:
- `frontend/src/utils/jwt.ts`
- `frontend/src/context/AuthContext.tsx`
- `frontend/src/components/ProtectedRoute.tsx`
- `frontend/src/components/AdminRoute.tsx`

JWT decoding is for client-side UX only; backend signature validation remains authoritative. Auth context restores and verifies sessions through `/api/users/me`, handles token expiry, login, logout, and 401/403 behavior. A regular USER denied access to ADMIN routes must remain logged in.

### Frontend Phase 1D — routing and auth pages
Created:
- `frontend/src/pages/LandingPage.tsx`
- `frontend/src/pages/LoginPage.tsx`
- `frontend/src/pages/RegisterPage.tsx`
- `frontend/src/pages/PlaceholderPage.tsx`
- `frontend/src/pages/NotFoundPage.tsx`

Modified:
- `frontend/src/main.tsx`
- `frontend/src/App.tsx`

Existing design/layout files were reused:
- `frontend/src/styles/variables.css`
- `frontend/src/styles/global.css`
- `frontend/src/components/layout/AppLayout.tsx`
- `frontend/src/components/layout/Navbar.tsx`
- `frontend/src/components/layout/Footer.tsx`

Routing:
- Public: `/`, `/login`, `/register`
- Protected: `/products`, `/cart`, `/orders`
- Admin-only: `/admin`
- Catch-all: `*`

Login/register validation matches backend constraints. Login redirects to the requested protected route or `/`. Registration redirects to `/login`, prefills email, and does not auto-login.

Legacy static frontend at `src/main/resources/static/` has been preserved. Vite starter files (`frontend/src/index.css`, `frontend/src/App.css`, `frontend/src/assets/*`) remain on disk but are no longer imported where the new CSS is used. Do not delete these unless the user explicitly approves.

## 4. Verification already completed

### Phase 1D frontend verification
- `npx tsc -b` passed.
- `npm run build` passed.
- Browser checks on desktop (1280×800) and mobile (390×844) passed.
- Verified landing page, navigation, login/register client-side validation, protected-route redirect, 404 page, and mobile navigation.
- No browser console errors reported.
- Lint was attempted but failed because optional native package `@oxlint/binding-darwin-arm64` was missing from `node_modules`. Do not spend credits fixing this unless lint becomes essential.

### Live frontend/backend smoke test
Passed against local services:
- PostgreSQL accepting connections at `localhost:5432`.
- Spring Boot started at `http://localhost:8080`.
- Vite frontend started at `http://localhost:5173`.
- Registration via UI: `POST /api/auth/register` returned 201.
- Login via UI: `POST /api/auth/login` returned 200.
- Authenticated `/api/users/me` returned 200.
- Page refresh restored authenticated session.
- USER could open protected placeholder routes `/products`, `/cart`, `/orders`.
- USER was denied `/admin` and remained logged in.
- Logout worked; protected routes redirected to login.
- Zero console errors, failed API requests, CORS errors, or proxy errors after Vite was run with localhost proxy access.
- One disposable test USER was created: `smoketest.20261220@example.com`. It was intentionally left in the database. Do not delete it without user approval.
- A real ADMIN account accessing `/admin` was **not tested**. No account or role was modified to create one.
- React StrictMode caused `/api/users/me` to be called twice during development reload; this was considered expected dev behavior.

The first Vite proxy attempt inside a sandbox failed with `EPERM` reaching localhost Spring Boot. Restarting Vite with localhost proxy access resolved it. This was an environment restriction, not an application defect.

## 5. Backend API contract — source of truth for frontend work

Do not invent endpoints or DTO fields. Re-inspect backend source if any uncertainty arises.

### Authentication
- `POST /api/auth/register` — public; request `{name,email,password}`; returns `UserResponse`.
- `POST /api/auth/login` — public; request `{email,password}`; returns `{token,tokenType}` where tokenType is `Bearer`.
- `GET /api/users/me` — authenticated; returns plain text `Authenticated user: <email>`.

### Categories
- `GET /api/categories`
- `GET /api/categories/{id}`
- `POST /api/categories` — ADMIN only.
- DTO response `{id,name}`; request `{name}`.
- There are no category PUT or DELETE endpoints.

### Products
- `GET /api/products` — authenticated.
- `GET /api/products/{id}` — authenticated.
- `GET /api/products/category/{categoryId}` — authenticated.
- `POST /api/products` — ADMIN only.
- `PUT /api/products/{id}` — ADMIN only.
- `DELETE /api/products/{id}` — ADMIN only.
- Product request: `{name,description?,price,stock,categoryId}`.
- Product response: `{id,name,description,price,stock,categoryId,categoryName}`.
- No `imageUrl`, pagination, sorting, or search support in the current backend.

### Cart
- `GET /api/cart` — authenticated.
- `POST /api/cart/items` — `{productId,quantity}`.
- `PUT /api/cart/items/{productId}` — `{quantity}`.
- `DELETE /api/cart/items/{productId}` — returns 204.

### Orders
- `POST /api/orders` — no request body; checks current user's cart, validates stock, decrements stock, clears cart.
- `GET /api/orders` — authenticated.
- `GET /api/orders/{id}` — owner-only.
- Status values: `PLACED`, `CONFIRMED`, `CANCELLED`.

All non-auth API routes require a JWT bearer token. Admin product/category mutations require ADMIN. A USER receiving 403 must remain authenticated. Global application error response is `{timestamp,status,error,message,path}`; security 401/403 responses may have an empty body.

## 6. Current development position and next work

**Latest confirmed state: Frontend Phases 1A–5 complete, live customer smoke test passed, Phase 6B deployment prep complete (local builds passing; Docker daemon not running). Ready for Git push and Render + Neon deployment on user approval.**

### Required Production Environment Variables (names only — no values)
- **Render Backend Web Service (Docker):** `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `JWT_EXPIRATION`, `CORS_ALLOWED_ORIGINS`, optional `SPRING_JPA_SHOW_SQL`, optional `SPRING_JPA_FORMAT_SQL` (`PORT` is injected automatically by Render).
- **Render Frontend Static Site (build-time):** `VITE_API_BASE_URL` (backend HTTPS URL).
- **Neon PostgreSQL:** Append `?sslmode=require` to `DB_URL` (JDBC format).

### Phase 2 — Storefront and product browsing
Implement only:
1. Product listing using `GET /api/products`.
2. Category list/filter using `GET /api/categories` and/or `GET /api/products/category/{categoryId}`.
3. Responsive product cards.
4. Product name, description, price, stock, category.
5. Product detail route using `GET /api/products/{id}`.
6. Loading, empty, and API error states.
7. Navigation between listing and detail.

Use existing API service modules and DTOs. No fake product data. No invented image URLs. No backend changes. Do not add search, pagination, or sorting because the backend does not support them.

After Phase 2, implement the essential cart, checkout/order history, and admin features in focused phases. Then deploy. Avoid optional polish.

## 7. Credit-conservation and delivery strategy

The user's priority has changed: **get a complete, working, publicly deployed application using the fewest reasonable AI credits.**

Use this approach:
- One meaningful phase per agent prompt; batch tightly related tasks.
- Reuse existing code, API modules, DTOs, CSS, layout, and auth.
- No repeated project-wide audits unless a real blocker appears.
- Avoid excessive screenshots, narration, repeated browser checks, and cosmetic iterations.
- Run TypeScript and production build checks at the end of each meaningful phase.
- Browser-test at milestone level, not after every small edit.
- Fix actual functional/build errors; defer optional polish.
- No fake data, invented endpoints, or unnecessary dependencies.
- Do not change working backend code unless essential and explain why first.
- Keep documentation updates concise and at meaningful milestones.
- If a tool/model returns a temporary capacity error, do not loop repeated retries.
- Report clear blockers and wait for user direction instead of spending credits on speculative fixes.

### Deployment objective
Deploy the React frontend, Spring Boot API, and persistent PostgreSQL database. Prefer a genuinely free or low-cost option; verify current provider limits and sleeping/usage constraints before choosing. Do not assume a provider remains free. User has a tight budget and does not want unexpected charges. Do not purchase a plan or enable paid resources without explicit approval.

Keep production concerns essential:
- Persistent PostgreSQL storage.
- Production environment variables managed securely by hosting provider.
- Correct frontend API base URL / same-origin or configured CORS strategy.
- HTTPS.
- JWT secret configured securely, never committed.
- Production build and a basic end-to-end smoke test.
- README with live URL, core features, screenshots, and local setup instructions.

Target is a credible recruiter-demo project, not an over-engineered commercial platform.

## 8. Git status — last reported, must re-check

Last reported:
- Branch: `main...origin/main [ahead 1]`
- Local unpushed commit: `5e2c49e chore: configure isolated test database and ignore DS_Store`
- Modified, unstaged: `src/main/java/com/jayesh/ecommerce_api/config/SecurityConfig.java` (pre-existing one-line addition permitting `/`, `/index.html`, `/style.css`, `/app.js`)
- Untracked: `CHANGELOG.md`, `DEVELOPMENT_ROADMAP.md`, `PROJECT_CONTEXT.md`, `frontend/`, `src/main/resources/static/`
- Staged: none.

This may now be stale. Run `git status -sb` to inspect. Do not stage, commit, push, or otherwise change Git state without explicit user permission. Do not discard or overwrite the existing SecurityConfig modification.

## 9. Safe local commands

From the project root:

Backend:
```bash
./mvnw spring-boot:run
```

Frontend (separate terminal):
```bash
npm --prefix frontend run dev -- --host localhost --port 5173
```

Frontend type check:
```bash
cd frontend && npx tsc -b
```

Frontend production build:
```bash
npm --prefix frontend run build
```

Backend tests (inspect test profile/config first; preserve the separate test DB):
```bash
./mvnw test
```

Do not run destructive database commands or change DB configuration. Never include `.env` values in reports.

## 10. Non-negotiable user constraints

- User is a Java Backend Developer intern/fresher candidate in India; project should be practical, explainable, and portfolio-ready.
- User is a beginner in React/TypeScript and prefers sequential, direct, beginner-friendly guidance.
- User is budget-conscious; prioritize free tools and hosting. No paid subscription, API credits, or hosting plan without explicit approval.
- Existing project must be continued, not recreated.
- Do not delete existing files or legacy static frontend.
- Do not modify backend unnecessarily.
- Do not stage/commit/push or perform other Git operations without explicit approval.
- Never expose secrets, passwords, JWTs, `.env`, or private credentials.
- Explain meaningful decisions briefly; avoid overwhelming the user.
- Do not begin the next phase without reporting the completed phase and waiting for approval where required.

---

**First action for the new agent:** read the existing project docs, inspect the current repository and Git status without modifying anything, then resume Phase 2 only. The user has already approved Phase 2 and wants credit-efficient progress toward deployment.
