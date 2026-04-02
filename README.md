# Linetee

MERN monorepo: **React (Vite) SPA** + **Express** + **MongoDB** (Mongoose). This phase includes API health checks, database models aligned with drafts/orders, and an animated marketing landing page.

## Prerequisites

- **Node.js** LTS (v20 or v22 recommended)
- **npm** (ships with Node)
- **MongoDB** — either [MongoDB Community Server](https://www.mongodb.com/try/download/community) locally or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

## MongoDB setup

### Option A: Local MongoDB

1. Install MongoDB Community for your OS and start the server (e.g. `brew services start mongodb-community@7.0` on macOS, or run `mongod` with your config).
2. The app uses database name **`linetee`** (created automatically on first write).
3. Default connection string:

   ```text
   mongodb://127.0.0.1:27017/linetee
   ```

4. Optional: connect with [MongoDB Compass](https://www.mongodb.com/products/compass) using the same URI.

### Option B: MongoDB Atlas

1. Create a project and a **free M0** cluster.
2. **Database Access**: create a database user (username + password).
3. **Network Access**: add your IP (or `0.0.0.0/0` for development only).
4. **Connect** → Drivers → copy the SRV connection string.
5. Replace `<password>` with your user’s password and set a database name, e.g. `...mongodb.net/linetee?retryWrites=true&w=majority`.
6. Put the full URI in `backend/.env` as `MONGODB_URI`.

## Environment variables

### Backend (`backend/.env`)

Copy from `backend/.env.example`:

| Variable           | Description                          | Example                          |
| ------------------ | ------------------------------------ | -------------------------------- |
| `PORT`             | HTTP port for the API                | `5001` (avoid `5000` on macOS)   |
| `MONGODB_URI`      | MongoDB connection string            | `mongodb://127.0.0.1:27017/linetee` |
| `FRONTEND_ORIGIN`  | Allowed CORS origin (Vite dev server)  | `http://localhost:5173`          |
| `NODE_ENV`         | Node environment                     | `development`                    |

### Frontend (`frontend/.env`)

Copy from `frontend/.env.example`:

| Variable        | Description        | Example                |
| --------------- | ------------------ | ---------------------- |
| `VITE_API_URL`  | Backend base URL   | `http://localhost:5001` |

## Install and run

**Terminal 1 — API**

```bash
cd backend
npm install
cp .env.example .env
# Edit .env if needed (especially MONGODB_URI for Atlas)
npm run dev
```

**Terminal 2 — SPA**

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:5001](http://localhost:5001) by default (or your `PORT` in `backend/.env`)

**Port 5000:** On macOS it is often taken by **AirPlay Receiver**, which causes `EADDRINUSE`. This repo defaults to **5001** in `backend/.env.example`. If you change `PORT`, set `VITE_API_URL` in `frontend/.env` to the same URL.

**MongoDB `ECONNREFUSED 127.0.0.1:27017`:** MongoDB is not running locally, or you need to point `MONGODB_URI` in `backend/.env` at **MongoDB Atlas** (see above). The API can still start without Mongo; `/api/health` will show `db: disconnected` until the database is reachable.

**Atlas `queryTxt ETIMEOUT` or SRV lookup timeout:** Your machine cannot finish **DNS** for `mongodb+srv` (TXT/SRV records) in time—often **VPN**, **strict firewall**, or **slow/blocked DNS**. This is **not** a wrong password (that would say authentication failed).

1. From `backend/`, run: `node scripts/check-atlas-dns.mjs YOUR_HOST` (hostname only, e.g. `linetee-dev.grsksod.mongodb.net` from your URI, **no** `mongodb+srv://`).
2. If SRV or TXT **fails or hangs**: turn **VPN** off; set Mac DNS to **1.1.1.1** and **8.8.8.8** (System Settings → Network → Wi‑Fi → Details → DNS); try a **phone hotspot**; on restrictive Wi‑Fi ask for DNS/port 53 to be unblocked.
3. Try [MongoDB Compass](https://www.mongodb.com/products/compass) with the same URI—if Compass fails too, it confirms **network/DNS**, not Node.
4. In Atlas **Connect**, if a **standard** `mongodb://` connection string (comma-separated hosts) is available, you can use that in `MONGODB_URI` instead of `mongodb+srv` (bypasses SRV lookup).
5. URI shape: `...mongodb.net/linetee?retryWrites=true&w=majority` (include `/linetee` before `?`).

## Verify

```bash
curl -s http://localhost:5001/api/health
```

Expect JSON like `{ "ok": true, "db": "connected" }` when MongoDB is reachable.

Production frontend build:

```bash
cd frontend && npm run build
```

## Project structure

```text
backend/src/
  server.js          # Express entry
  config/db.js       # Mongoose connection
  models/            # User, Draft, Product, Category, Session, etc.
  routes/            # API routes (health, future auth/orders)
  middleware/        # Error handler, etc.

frontend/src/
  pages/Landing.jsx
  components/layout/
  components/landing/
  assets/            # Add logo.svg (or png) here
```

## Next steps

- JWT or session auth and `/api/auth` routes
- CRUD for drafts/orders and cart
- Admin/catalog UI wired to `products` / `categories`

## License

Private / your choice.
