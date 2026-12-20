# CommerceX — Full-Stack E-Commerce Platform

A full-stack e-commerce portfolio application built with **Java 25**, **Spring Boot 4.1.0**, **Spring Security + JWT**, **PostgreSQL (Neon)**, and a **React 19 + TypeScript + Vite** frontend.

CommerceX implements end-to-end customer shopping workflows—authentication, category browsing, product details, persistent shopping carts, transactional order checkout with inventory deduction, and order history—alongside role-based admin catalog management and cloud deployment via **Render** and **Neon**.

---

## Live Demo

- **Frontend:** https://commercex-frontend.onrender.com
- **Backend API:** https://commercex-backend-xd8b.onrender.com
- **Health Check:** https://commercex-backend-xd8b.onrender.com/actuator/health

> **Note on cold starts:** The backend runs on Render's free tier, which spins down after 15 minutes of inactivity. The first request after an idle period may take extra time while the service wakes up. Neon PostgreSQL compute also scales to zero after inactivity and wakes automatically on the first query.

---

## Table of Contents

- [Live Demo](#live-demo)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Local Setup](#local-setup)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Database Model](#database-model)
- [Testing and Verification](#testing-and-verification)
- [Deployment Overview](#deployment-overview)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)
- [Interview Discussion Points](#interview-discussion-points)

---

## Architecture

The React SPA communicates directly with the Spring Boot REST API over HTTPS using `fetch`, authenticating protected requests with a Bearer JWT and validated via configured CORS origins. The Spring Boot service runs in a Docker container on Render and persists data in Neon PostgreSQL over TLS (`sslmode=require`).

```mermaid
flowchart LR
    U["User Browser"] -->|"HTTPS"| FE["React + TypeScript SPA<br/>(Render Static Site)"]
    FE -->|"HTTPS + CORS<br/>Authorization: Bearer JWT"| BE["Spring Boot 4.1 REST API<br/>(Render Docker Web Service)"]
    BE -->|"Spring Security<br/>JwtAuthenticationFilter"| SEC["Stateless Auth &<br/>@PreAuthorize RBAC"]
    SEC --> SVC["Service Layer<br/>(Transactional Checkout)"]
    SVC -->|"Spring Data JPA / Hibernate<br/>JDBC + sslmode=require"| DB[("Neon PostgreSQL")]
```

**Request & Checkout Flow:**
1. Register (`POST /api/auth/register`) or log in (`POST /api/auth/login`) to receive a signed JWT containing `sub` (email), `role` (`USER` or `ADMIN`), `iat`, and `exp` claims.
2. `JwtAuthenticationFilter` (`OncePerRequestFilter`) validates the Bearer token on each protected request and populates Spring Security's `SecurityContext` (stateless session policy).
3. Customers browse products/categories, manage their persistent cart, and place orders.
4. Checkout runs transactionally: validates non-empty cart and available stock, computes totals server-side, creates the `Order` and `OrderItem` records, decrements product stock, and clears the cart.

---

## Tech Stack

| Layer | Technology | Version (from project files) |
|---|---|---|
| **Backend Language** | Java | 25 |
| **Backend Framework** | Spring Boot | 4.1.0 |
| **Security & Auth** | Spring Security + JJWT (`jjwt-api`, `jjwt-impl`, `jjwt-jackson`) | 0.12.6 (JJWT) |
| **Persistence** | Spring Data JPA / Hibernate + PostgreSQL Driver | Managed by Spring Boot 4.1.0 |
| **Validation & Tooling** | Jakarta Validation, Lombok, Spring Boot Actuator, Maven Wrapper | Managed by Spring Boot 4.1.0 |
| **Frontend Library** | React / React DOM | `^19.3.1` |
| **Routing** | React Router DOM | `^7.18.8` |
| **Frontend Language** | TypeScript | `~5.8.3` |
| **Build Tool** | Vite | `^6.3.5` (lockfile: 6.4.6) |
| **Styling & HTTP** | Plain CSS design tokens + native `fetch` API | — |
| **Database** | PostgreSQL (Neon managed in production) | PostgreSQL 17 local / Neon prod |
| **Containerization** | Docker (multi-stage `eclipse-temurin:25-jdk` → `25-jre`) | — |
| **Hosting** | Render Static Site (frontend) + Render Free Web Service (backend) | Free tier |

---

## Features

### Customer Experience
- User registration and login with client-side validation matching backend constraints and post-login redirect to the requested route.
- Product catalog listing (`GET /api/products`) and category filtering (`GET /api/categories`, `GET /api/products/category/{categoryId}`) synced with URL query parameters (`?category=`).
- Product detail pages (`/products/:id`) displaying description, INR-formatted pricing, category link, and stock availability badges.
- Shopping cart management (`/cart`): add items with quantity controls, increment/decrement quantity, remove items, view backend-calculated subtotals/totals, and handle empty/error states.
- Transactional order checkout (`POST /api/orders`), order confirmation view (`/orders/:id`), and order history (`/orders`) with status badges (`PLACED`, `CONFIRMED`, `CANCELLED`).

### Authentication and Authorization
- BCrypt password hashing on registration; new accounts default to `USER` (clients cannot self-register as `ADMIN`).
- Stateless JWT authentication via `Authorization: Bearer <token>` and `SessionCreationPolicy.STATELESS`.
- Method-level authorization via `@EnableMethodSecurity` and `@PreAuthorize("hasRole('ADMIN')")` on admin endpoints.
- Owner-only order detail access (`GET /api/orders/{id}`).
- Frontend route guards (`ProtectedRoute` and `AdminRoute`) that keep regular `USER` accounts signed in when denied access (`403`) to `/admin`.

### Admin Functionality
- Role-protected Admin Dashboard (`/admin`) backed by admin-only endpoints:
  - Create categories (`POST /api/categories`).
  - Create, edit, and delete products (`POST /api/products`, `PUT /api/products/{id}`, `DELETE /api/products/{id}`).

### Backend Engineering
- Layered architecture (`controller` → `dto` → `service` / `service.impl` → `repository` → `entity`).
- Java DTOs with Jakarta Bean Validation decoupling API contracts from JPA entities.
- Centralized `@RestControllerAdvice` exception handling (`GlobalExceptionHandler` + `ErrorResponse`).
- Transactional checkout ensuring stock validation, order creation, inventory decrement, and cart clearing succeed or roll back together.
- Spring Boot Actuator restricted to `/actuator/health` with `show-details=never`.

### Deployment and Infrastructure
- Multi-stage root `Dockerfile` running as non-root `appuser` with conservative JVM memory flags (`-XX:MaxRAMPercentage=55.0 -XX:MaxMetaspaceSize=112m -XX:+UseSerialGC -XX:+ExitOnOutOfMemoryError`) sized for a 512 MB container.
- `.dockerignore` excluding `.env*`, `.git`, `frontend/`, `target/`, and documentation from the backend image.
- Configurable CORS via `CORS_ALLOWED_ORIGINS` and dynamic port binding via `server.port=${PORT:8080}`.
- Frontend `VITE_API_BASE_URL` support with automatic fallback to relative `/api/...` paths in local development.

---

## Project Structure

```text
ecommerce-api/
├── Dockerfile                          # Multi-stage Java 25 build & JRE runtime
├── .dockerignore                       # Excludes secrets, frontend, and dev files
├── docker-compose.yml                  # Optional local PostgreSQL container
├── pom.xml                             # Spring Boot 4.1.0 Maven configuration
├── mvnw / mvnw.cmd                     # Maven wrapper
├── postman/
│   ├── E-Commerce-API.postman_collection.json
│   └── E-Commerce-Local.postman_environment.json
├── src/
│   ├── main/
│   │   ├── java/com/jayesh/ecommerce_api/
│   │   │   ├── config/SecurityConfig.java
│   │   │   ├── controller/             # Auth, User, Category, Product, Cart, Order
│   │   │   ├── dto/                    # Request/Response DTOs
│   │   │   ├── entity/                 # User, Role, Category, Product, Cart, CartItem, Order, OrderItem, OrderStatus
│   │   │   ├── exception/              # GlobalExceptionHandler, ErrorResponse
│   │   │   ├── repository/             # Spring Data JPA repositories (7)
│   │   │   ├── security/               # JwtAuthenticationFilter
│   │   │   └── service/ (+ impl/)      # Business logic & transactional checkout
│   │   └── resources/
│   │       ├── application.properties
│   │       └── static/                 # Legacy static prototype (preserved)
│   └── test/resources/
│       └── application.properties      # Isolated test DB configuration
└── frontend/
    ├── package.json
    ├── vite.config.ts                  # Dev proxy (/api -> http://localhost:8080)
    ├── tsconfig.json
    └── src/
        ├── api/                        # Shared fetch client & typed API modules
        ├── components/                 # ProtectedRoute, AdminRoute, AppLayout, Navbar, Footer
        ├── context/AuthContext.tsx     # Session restore, login, logout, 401 handling
        ├── pages/                      # Landing, Login, Register, Products, ProductDetail, Cart, Orders, OrderDetail, Admin, NotFound
        ├── styles/                     # variables.css, global.css
        ├── types/api.ts                # TypeScript DTO mirrors
        └── utils/                      # currency.ts (INR), jwt.ts
```

---

## Local Setup

### Prerequisites
- Java 25
- PostgreSQL (local instance or Neon branch)
- Node.js 20+ and npm (frontend uses Vite 6 for Node 20 compatibility)

### 1. Backend
Create a local `.env` file in the repository root (gitignored — see [Environment Variables](#environment-variables) below), then run:

```bash
./mvnw spring-boot:run
```

The API runs at `http://localhost:8080`. Health check: `http://localhost:8080/actuator/health`.

To package the JAR without tests:

```bash
./mvnw package -DskipTests
```

### 2. Frontend
In a separate terminal:

```bash
npm --prefix frontend ci
npm --prefix frontend run dev
```

The Vite dev server runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:8080`.

To run TypeScript checking and a production build:

```bash
./frontend/node_modules/.bin/tsc -b frontend
npm --prefix frontend run build
```

For frontend-specific details, see [frontend/README.md](frontend/README.md).

---

## Environment Variables

Do **not** commit `.env` files, secrets, or credentials.

### Backend (Spring Boot / Render Web Service)

| Variable | Required | Description |
|---|---|---|
| `DB_URL` | Yes | PostgreSQL JDBC URL (for Neon, use `jdbc:postgresql://<host>/<db>?sslmode=require`) |
| `DB_USERNAME` | Yes | Database username |
| `DB_PASSWORD` | Yes | Database password |
| `JWT_SECRET` | Yes | Secret key used to sign and verify JWTs (use a strong random value in production) |
| `JWT_EXPIRATION` | Yes | JWT expiration duration in milliseconds |
| `CORS_ALLOWED_ORIGINS` | Prod | Comma-separated allowed frontend origins (defaults to local Vite origins `http://localhost:5173,http://127.0.0.1:5173`) |
| `PORT` | Auto (Render) | HTTP port for Tomcat (`server.port=${PORT:8080}`) |
| `SPRING_JPA_SHOW_SQL` | Optional | Toggle SQL logging (`true` by default locally; recommended `false` in production) |
| `SPRING_JPA_FORMAT_SQL` | Optional | Toggle SQL log formatting (`true` by default locally; recommended `false` in production) |

### Frontend (Vite / Render Static Site)

| Variable | Required | Description |
|---|---|---|
| `VITE_API_BASE_URL` | Prod | Deployed backend origin (e.g., `https://<backend>.onrender.com`). Leave unset in local dev to use the Vite `/api` proxy. |

---

## API Reference

Local base URL: `http://localhost:8080`
Production base URL: `https://commercex-backend-xd8b.onrender.com`
Postman collection: `postman/E-Commerce-API.postman_collection.json`

### Public & System

| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Creates a `USER` account |
| `POST` | `/api/auth/login` | Public | Returns `{ token, tokenType: "Bearer" }` |
| `GET` | `/actuator/health` | Public | Returns health status (`show-details=never`) |

### Users

| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `GET` | `/api/users/me` | Authenticated | Returns plain text ("Authenticated user: <email>") |

### Categories

| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `GET` | `/api/categories` | Authenticated | List all categories |
| `GET` | `/api/categories/{id}` | Authenticated | Get category by ID |
| `POST` | `/api/categories` | `ADMIN` | Create a category |

### Products

| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `GET` | `/api/products` | Authenticated | List all products |
| `GET` | `/api/products/{id}` | Authenticated | Get product by ID |
| `GET` | `/api/products/category/{categoryId}` | Authenticated | Filter products by category |
| `POST` | `/api/products` | `ADMIN` | Create a product |
| `PUT` | `/api/products/{id}` | `ADMIN` | Update a product |
| `DELETE` | `/api/products/{id}` | `ADMIN` | Delete a product (`204 No Content`) |

### Cart

| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `GET` | `/api/cart` | Authenticated | Get current user's cart |
| `POST` | `/api/cart/items` | Authenticated | Add `{ productId, quantity }` |
| `PUT` | `/api/cart/items/{productId}` | Authenticated | Update `{ quantity }` |
| `DELETE` | `/api/cart/items/{productId}` | Authenticated | Remove item (`204 No Content`) |

### Orders

| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `POST` | `/api/orders` | Authenticated | Place order from current user's cart (no body) |
| `GET` | `/api/orders` | Authenticated | List current user's orders |
| `GET` | `/api/orders/{id}` | Authenticated (owner only) | Get individual order details |

---

## Database Model

Entities defined under `src/main/java/com/jayesh/ecommerce_api/entity`:

```mermaid
erDiagram
    USER ||--o| CART : "has"
    USER ||--o{ ORDER : "places"
    CATEGORY ||--o{ PRODUCT : "contains"
    CART ||--o{ CART_ITEM : "contains"
    PRODUCT ||--o{ CART_ITEM : "referenced by"
    ORDER ||--o{ ORDER_ITEM : "includes"
    PRODUCT ||--o{ ORDER_ITEM : "referenced by"
```

- **User** (`id`, `name`, `email`, `password`, `role` — `USER` / `ADMIN`)
- **Category** (`id`, `name`)
- **Product** (`id`, `name`, `description`, `price`, `stock`, `category`)
- **Cart** (`id`, `user`, `items`)
- **CartItem** (`id`, `cart`, `product`, `quantity`)
- **Order** (`id`, `user`, `totalAmount`, `status` — `PLACED` / `CONFIRMED` / `CANCELLED`, `createdAt`, `items`)
- **OrderItem** (`id`, `order`, `product`, `productName`, `price`, `quantity`, `subtotal`)

---

## Testing and Verification

### Build Checks and Test Configuration
- **Backend build (tests skipped):** `./mvnw package -DskipTests -B` — passed.
- **Frontend TypeScript check:** `./frontend/node_modules/.bin/tsc -b frontend` — passed (0 errors).
- **Frontend production build:** `npm --prefix frontend run build` — passed.
- **Test database configuration:** `src/test/resources/application.properties` targets an isolated local PostgreSQL database (`ecommerce_test_db`) with `ddl-auto=create-drop`. These tests are **not** executed by `./mvnw package -DskipTests -B`.

### Local Manual End-to-End Smoke Test (Passed)
Verified against local PostgreSQL, Spring Boot (`localhost:8080`), and Vite (`localhost:5173`):
- Unauthenticated redirect from `/cart` to `/login` with notice banner.
- Customer registration (`201`), login (`200`), and session restoration via `/api/users/me`.
- Product listing, category filtering, and product detail views with INR formatting.
- Add to cart, increment/decrement quantity with updated INR totals, item removal, and empty-cart persistence across reload.
- Order placement (`201`), confirmation banner, post-order cart clearing, order history, and order detail verification.
- Normal `USER` access to `/admin` properly denied (`403 — Forbidden`) while keeping the user signed in.
- Zero browser console errors across the flow.

### Not Yet Verified
- **Admin production CRUD UI flow:** Create/edit/delete operations on `/admin` have **not** yet been tested live with an `ADMIN` account in production.
- **Automated frontend tests:** No Jest/Vitest/Playwright test suite is configured.
- **Live deployment smoke check:** `/actuator/health` returns `{"status":"UP"}` and the frontend loads publicly; full authenticated checkout on production has not been documented as completed here.

---

## Deployment Overview

| Component | Platform | Configuration |
|---|---|---|
| **Frontend** | Render Static Site | Root directory: `frontend`, build command: `npm ci && npm run build`, publish directory: `dist`, SPA rewrite: `/*` → `/index.html` |
| **Backend** | Render Free Web Service | Runtime: Docker (`Dockerfile`), health check path: `/actuator/health`, dynamic `$PORT`, env-based CORS & DB config |
| **Database** | Neon PostgreSQL (Free) | Managed persistent PostgreSQL accessed via JDBC with `?sslmode=require` |

---

## Known Limitations

- **No payment gateway:** Checkout records orders directly in the database without processing real payments.
- **No product image URL support:** The current backend product model does not store image URLs.
- **No product search, sorting, or pagination:** Product browsing currently supports full listing and category filtering only.
- **No category edit/delete endpoints:** Categories can be listed, retrieved, and created (by `ADMIN`), but not updated or deleted.
- **Render free-tier cold starts:** Backend sleeps after 15 minutes of inactivity; the first request after an idle period may experience a delay while the service wakes up.
- **Admin production CRUD not yet verified:** Role denial for `USER` is verified, but live `ADMIN` CRUD testing has not been run.

---

## Future Improvements

- Automated unit, integration, and frontend tests (JUnit/Mockito/Testcontainers + Vitest/Playwright)
- Product search, pagination, sorting, and image storage/URLs
- Admin order management (status transitions and cancellation/refund workflows)
- Refresh token rotation and logout revocation
- Database schema migrations with Flyway or Liquibase
- OpenAPI / Swagger API documentation
- CI/CD pipeline (GitHub Actions for build and test checks)
- Payment gateway integration (e.g., Razorpay / Stripe test mode)

---

## Interview Discussion Points

- **Stateless JWT & RBAC:** A custom `OncePerRequestFilter` validates signed JWTs per request and populates Spring Security's `SecurityContext` with role authorities, while `@PreAuthorize("hasRole('ADMIN')")` enforces authorization at the method level.
- **Transactional checkout:** Order creation executes inside a service transaction that validates cart contents and inventory, computes totals server-side, creates order snapshots (`productName`, `price`, `subtotal`), decrements stock, and clears the cart atomically.
- **DTO boundary & validation:** Request/response DTOs paired with Jakarta Validation prevent exposing JPA entities (such as password hashes) and keep API contracts independent of persistence models.
- **Production-aware containerization:** The multi-stage `Dockerfile` builds with JDK 25 and runs on JRE 25 as a non-root user with tuned JVM flags (`MaxRAMPercentage`, `MaxMetaspaceSize`, `SerialGC`) for constrained 512 MB containers.
- **Clean frontend/backend separation:** A shared typed `fetch` client handles bearer tokens, `204 No Content`, plain-text responses, `401` session expiration (without logging out on `403`), and environment-aware `VITE_API_BASE_URL` resolution.
