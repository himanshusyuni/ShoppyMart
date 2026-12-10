# ShoppyMart

An in-store shopping companion: build your grocery list, and ShoppyMart plans the shortest walk through the store's aisles — stop by stop, from the entrance to the checkout.

## Live

- **App:** https://shoppy-mart-ochre.vercel.app — click **Log in as test user** to try it without an account (it starts with a few items in the cart), or create your own.
- **API:** https://shoppy-mart-8cnp.vercel.app — e.g. [`/api/health`](https://shoppy-mart-8cnp.vercel.app/api/health) and [`/api/item/bulk`](https://shoppy-mart-8cnp.vercel.app/api/item/bulk).

## Features

- **Catalog** with search and aisle filters, live cart totals (with a 5% member discount).
- **Route planner**: the store floor is a graph of 28 walk points. Distances come from Dijkstra; stop order uses nearest-neighbour plus 2-opt, so the trip is one efficient loop instead of item-by-item back-and-forth.
- **Guided walk**: a floor-plan map shows the live leg, walked legs and your position; tick off each stop as you pick it up.
- Responsive (phone cart sheet and summary bar), light and dark themes, keyboard arrows on the route page.

## Project layout

```
frontend/   React 18 + Vite + Tailwind
  src/lib/storeMap.js   floor plan, graph and route planner
  src/lib/catalog.json  product list with shelf blocks (also used by the backend seed)
  src/lib/api.js        data layer: demo mode (browser only) or the Express API
backend/    Express + MongoDB (users, items, carts, JWT auth)
```

## Run locally

```bash
cd frontend && npm install && npm run dev
```

With no configuration the frontend runs in **demo mode**: the built-in catalog, and accounts and carts kept in the browser's localStorage.

To use the backend instead:

```bash
cd backend && cp .env.example .env   # fill in MONGODB_URI and JWT_SECRET
npm install && npm run seed && npm start
```

```bash
cd frontend && VITE_API_URL=http://localhost:3000 npm run dev
```

## Deploy

- **Frontend**: any static host. On Vercel, set the project root to `frontend` (build `npm run build`, output `dist`). Set `VITE_API_URL` to use the backend; leave it unset for demo mode.
- **Backend**: Vercel with root `backend`, environment variables `MONGODB_URI` (or `ATLAS_MONGODB_URI`, which the Vercel MongoDB Atlas integration sets), `JWT_SECRET` and `CORS_ORIGIN` (your frontend URL). `GET /api/health` reports whether the database is connected.
