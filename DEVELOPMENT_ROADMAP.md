# CommerceX --- Development Roadmap

**Last updated:** 20 December 2026

> Statuses reflect the last known project state. Verify the repository
> before relying on them.

## Phase 1 --- Frontend foundation

  ------------------------------------------------------------------------
  Subphase                Scope                    Last known status
  ----------------------- ------------------------ -----------------------
  1A                      React + TypeScript +     Complete
                          Vite scaffold            

  1B                      API types, shared fetch  Complete
                          client and API service   
                          modules                  

  1C                      JWT utilities,           Complete
                          AuthContext,             
                          protected/admin route    
                          guards                   

  1D                      App wiring, layout,      Complete
                          navigation,              
                          landing/login/register   
                          pages                    
  ------------------------------------------------------------------------

### Phase 1D --- completed scope

1.  Reused existing `variables.css`, `global.css`, `AppLayout.tsx`,
    `Navbar.tsx`, and `Footer.tsx`.
2.  Wired `variables.css`, `global.css`, `BrowserRouter`, and
    `AuthProvider` into `frontend/src/main.tsx`.
3.  Configured React Router in `frontend/src/App.tsx` with public routes
    (`/`, `/login`, `/register`), protected placeholder routes
    (`/products`, `/cart`, `/orders`), `AdminRoute` placeholder route
    (`/admin`) with styled Access Denied fallback, and catch-all 404.
4.  Implemented `LandingPage`, `LoginPage`, `RegisterPage`,
    `PlaceholderPage`, and `NotFoundPage`.
5.  Matched login/register client-side validation to backend DTO
    constraints (`LoginRequest` and `RegisterRequest`), with loading and
    error states.
6.  Implemented post-login redirect via `location.state.from` (default
    `/`) and post-registration redirect to `/login` with a confirmation
    banner (no auto-login).
7.  Preserved unused Vite starter files (`index.css`, `App.css`,
    `src/assets/*`) without deleting them.
8.  Verified with `tsc -b`, `npm run build`, and browser checks on
    desktop (`1280x800`) and mobile (`390x844`).

**Explicit exclusions for Phase 1D:** no product catalogue, product
details, cart, checkout, order history or admin CRUD functionality yet.
No backend changes. Do not delete the old static frontend. No Git
staging/commit/push.

## Phase 2 --- Storefront and product browsing (Complete)

Completed scope (verified against real backend contracts): - Product
listing (`GET /api/products`) - Category browsing/filtering
(`GET /api/categories`, `GET /api/products/category/{categoryId}` with
URL `?category=` state) - Product detail view (`/products/:id`,
`GET /api/products/{id}`) with back navigation preserving `?category=` -
Loading skeletons, empty (catalog + category), and error states with
retry - INR currency formatting (`frontend/src/utils/currency.ts`) -
Responsive product grid and detail layout (desktop/tablet/mobile) -
Strictly excluded search, pagination, sorting, image URLs, fake data,
and cart actions.

## Phase 3 --- Cart

Planned scope: - View current user's cart - Add product and quantity -
Update quantity - Remove item - Handle empty cart, stock errors and API
failures - Display totals using backend data where available

Use the existing cart API contract: - `GET /api/cart` -
`POST /api/cart/items` with `{productId,quantity}` -
`PUT /api/cart/items/{productId}` with `{quantity}` -
`DELETE /api/cart/items/{productId}`

Verify actual response DTOs before implementing UI.

## Phase 4 --- Orders and checkout

Planned scope: - Place order from the current user's cart - Show order
confirmation - List current user's orders - View order details - Display
status and items

Known contract: - `POST /api/orders` takes no body and uses the
authenticated user's cart. - `GET /api/orders` - `GET /api/orders/{id}`

The backend is responsible for stock validation/decrement and cart
clearing according to the last audit. Verify current source before
building around this behavior.

## Phase 5 --- Admin functionality

Planned scope: - Admin-only dashboard/navigation - Create category -
Create product - Edit product - Delete product - Handle authorization
errors correctly

Known admin operations: - `POST /api/categories` -
`POST /api/products` - `PUT /api/products/{id}` -
`DELETE /api/products/{id}`

No category update/delete endpoint was identified in the previous audit.
Verify before designing controls.

## Phase 6 --- Quality, polish and release readiness

Potential tasks: - Responsive and accessibility review - Form validation
consistency - API error handling review - Loading and empty states -
Frontend and backend test coverage - End-to-end manual test checklist -
README screenshots and setup instructions - Docker/local development
verification - Deployment strategy using free/low-cost options -
Recruiter-facing project explanation and interview preparation

Do not assume all tasks are required; prioritize reliability and a
coherent working demo.

## Phase completion checklist

For each phase: - \[ \] Inspect relevant existing code before edits. -
\[ \] Confirm exact scope and exclusions. - \[ \] Implement only the
agreed scope. - \[ \] Run relevant tests and builds. - \[ \] Review Git
diff and status. - \[ \] Check for secrets or accidental config
changes. - \[ \] Report files changed and verification results. - \[ \]
Update `PROJECT_CONTEXT.md`, this roadmap and `CHANGELOG.md`. - \[ \]
Stop and request approval before staging, committing or pushing.

## Current next action

Phase 2 (Storefront and product browsing) is complete and verified live
against Spring Boot + PostgreSQL. Stop here and await developer approval
before starting Phase 3 (Cart).
