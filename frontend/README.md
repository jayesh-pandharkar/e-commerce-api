# CommerceX Frontend

The React + TypeScript + Vite single-page application for **CommerceX**, consuming the deployed Spring Boot REST API over HTTPS.

For full-stack architecture, API reference, database schema, and live deployment details, see the [root README](../README.md).

## Stack

- **React** `^19.3.1` & **React DOM** `^19.3.1`
- **React Router DOM** `^7.18.8`
- **TypeScript** `~5.8.3`
- **Vite** `^6.3.5` (lockfile: `6.4.6`; pinned to Vite 6 for Node.js 20 compatibility)
- Native `fetch` API and plain CSS design tokens

## Local Development

```bash
npm ci
npm run dev
```

The dev server runs at `http://localhost:5173`. In local development, leave `VITE_API_BASE_URL` unset so Vite proxies `/api` requests to the local Spring Boot backend at `http://localhost:8080` (configured in `vite.config.ts`).

## Build & Type Check

```bash
npx tsc -b
npm run build
```

Production assets are emitted to `dist/`. When hosting as a static site (e.g., Render Static Site), configure a rewrite rule mapping `/*` → `/index.html` for client-side routing.

## API Base URL Configuration

The shared fetch client (`src/api/client.ts`) reads `VITE_API_BASE_URL` at build time:

| Environment | `VITE_API_BASE_URL` | Behavior |
|---|---|---|
| Local dev | *(unset / empty)* | Sends relative `/api/...` requests via Vite proxy |
| Production | `https://<backend>.onrender.com` | Resolves requests against the backend origin (trims trailing slashes and avoids duplicate `/api`) |

## Structure

```text
frontend/src/
├── api/          # Shared fetch client (client.ts) and typed API modules
├── components/   # ProtectedRoute, AdminRoute, and layout (AppLayout, Navbar, Footer)
├── context/      # AuthContext (JWT restore, login, logout, 401 handler)
├── pages/        # Landing, Login, Register, Products, ProductDetail, Cart, Orders, OrderDetail, Admin, NotFound
├── styles/       # variables.css (design tokens) and global.css
├── types/        # api.ts (DTO types matching backend records)
└── utils/        # currency.ts (INR formatting) and jwt.ts (client-side decode/expiry)
```
