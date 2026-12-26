# CVNepal Deployment Guide

Simple, low-cost deployment for the CVNepal MVP (Vite frontend + Node/Express backend + SQLite).

## Architecture

- **Frontend**: static site built by Vite (`dist/`).
- **Backend**: Node.js API (Phase 3) that stores payments in SQLite and saves payment screenshots.
- **Admin**: `/admin` route in the frontend; calls `/api/admin/*` on the backend.

Recommended split for MVP:
- Frontend on **Vercel** or **Netlify** (free).
- Backend on a small **VPS** (Ubuntu) or **Render** (with a persistent disk).

> SQLite needs a persistent filesystem. If you deploy the backend to Render/Railway/Fly, attach a persistent disk. Serverless functions are not a good fit for SQLite + file uploads.

## 1. Environment variables

### Backend (server)

| Variable | Required | Example | Notes |
|---|---|---|---|
| `ADMIN_PASSWORD` | Yes | `use-a-long-random-password` | Used for `/admin` login. Min 6 chars; use 16+ in production. |
| `PORT` | No | `3001` | API port. |
| `DATABASE_PATH` | No | `./data/cvnepal.db` | SQLite file path. Must be on persistent storage. |
| `UPLOADS_DIR` | No | `./uploads` | Where payment screenshots are stored. Must be persistent. |
| `FRONTEND_URL` | Recommended | `https://cvnepal.example.com` | Allowed CORS origin for the frontend. |
| `NODE_ENV` | Recommended | `production` | Enables production behavior. |

Also configure any Phase 3 payment settings (QR image/path, account name, wallet numbers) via env/config as documented by Phase 3.

### Frontend (Vite)

| Variable | Required | Example | Notes |
|---|---|---|---|
| `VITE_API_BASE` | Recommended | `https://api.cvnepal.example.com` | Backend base URL. Leave empty if frontend and backend share the same origin. |

## 2. Local run (development)

### Frontend

```bash
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

### Backend

Phase 3 creates the backend in `/server`. Once it exists:

```bash
cd server
npm install
# set env vars (see below)
npm run dev   # or: npm start
```

Example (Linux/macOS):

```bash
export ADMIN_PASSWORD="change-me-to-a-long-password"
export PORT=3001
export FRONTEND_URL="http://localhost:5173"
npm start
```

Example (Windows PowerShell):

```powershell
$env:ADMIN_PASSWORD="change-me-to-a-long-password"
$env:PORT="3001"
$env:FRONTEND_URL="http://localhost:5173"
npm start
```

If the admin API is not mounted by Phase 3, add this line in the server entry after the app is created:

```js
import { mountAdmin } from './admin/routes.js'
mountAdmin(app)
```

This mounts:
- `POST /api/admin/login`
- `GET /api/admin/payments`
- `POST /api/admin/payments/:id/approve`
- `POST /api/admin/payments/:id/reject`
- `GET /api/admin/stats`
- `POST /api/stats/cv-created` (public counter used by stats)

## 3. Deploy frontend (Vercel/Netlify)

1. Push the repo to GitHub.
2. Create a new Vercel/Netlify project from the repo.
3. Build settings:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Add env var:
   - `VITE_API_BASE=https://your-backend-domain`
5. Deploy.

Make sure the frontend router serves `index.html` for `/admin` (SPA fallback). Vercel/Netlify handle this automatically for most Vite setups; add a redirect rule if needed.

## 4. Deploy backend (cheap VPS, recommended)

Example: Ubuntu VPS (DigitalOcean/Hetzner/Lightsail).

```bash
# on the server
sudo apt update && sudo apt install -y nodejs npm git
git clone <your-repo> cvnepal
cd cvnepal/server
npm install --production

# create persistent dirs
mkdir -p /var/lib/cvnepal/uploads

# env
export NODE_ENV=production
export PORT=3001
export ADMIN_PASSWORD="a-long-random-password"
export DATABASE_PATH="/var/lib/cvnepal/cvnepal.db"
export UPLOADS_DIR="/var/lib/cvnepal/uploads"
export FRONTEND_URL="https://your-frontend-domain"

npm start
```

Run it with a process manager (systemd or pm2) and put Nginx/Caddy in front for HTTPS.

### Minimal Caddy reverse proxy

```
api.cvnepal.example.com {
  reverse_proxy localhost:3001
}
```

Caddy handles HTTPS automatically.

## 5. Back up the database

SQLite is a single file. Back it up regularly.

### Manual backup

```bash
mkdir -p /var/backups/cvnepal
sqlite3 /var/lib/cvnepal/cvnepal.db ".backup '/var/backups/cvnepal/cvnepal-$(date +%F).db'"
cp -r /var/lib/cvnepal/uploads /var/backups/cvnepal/uploads-$(date +%F)
```

### Daily cron backup

```bash
crontab -e
```

Add:

```
0 2 * * * sqlite3 /var/lib/cvnepal/cvnepal.db ".backup '/var/backups/cvnepal/cvnepal-$(date +\%F).db'" && find /var/backups/cvnepal -name 'cvnepal-*.db' -mtime +14 -delete
```

Also copy backups off the server (S3, Google Drive, or download weekly). The uploads folder contains payment screenshots and should be backed up too.

## 6. Security checklist

- [ ] Set a strong `ADMIN_PASSWORD` (16+ chars).
- [ ] Serve everything over HTTPS.
- [ ] Set `FRONTEND_URL`/CORS to only your real frontend domain.
- [ ] Do not commit `.env` files or the SQLite DB.
- [ ] Keep the server behind Nginx/Caddy; do not expose Node directly.
- [ ] Back up DB + uploads before every deploy.
- [ ] Check `/admin` on a phone before announcing.

## 7. Post-deploy smoke test

1. Create a CV on the live site.
2. Download the free watermarked PDF.
3. Submit a real NPR 150 payment with screenshot.
4. Log into `/admin`, verify screenshot, approve.
5. Confirm clean PDF download works.
6. Confirm DB backup file was created.
