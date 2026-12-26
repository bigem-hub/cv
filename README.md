# CVNepal

CV maker for job seekers in Nepal. Build a professional CV in minutes, download a free watermarked PDF, or pay **NPR 150** for a clean PDF after manual payment verification.

## What’s in this repo

- `src/` — Vite + React + Tailwind frontend
  - `src/features/landing` — landing page
  - `src/features/builder` — CV builder/preview
  - `src/features/payment` — payment + unlock flow
  - `src/features/admin` — admin dashboard (this phase)
  - `src/shared` — shared types/config/storage
- `server/` — Node/Express backend (Phase 3) + admin API
- `docs/` — testing, deploy, and launch notes

## Run locally

### 1) Frontend

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

### 2) Backend (Phase 3)

The backend lives in `server/` and provides payments, uploads, and stats. Once Phase 3 has created it:

```bash
cd server
npm install
```

Set environment variables, then start the server:

```bash
# Linux/macOS
export ADMIN_PASSWORD="change-me-to-a-long-password"
export PORT=3001
export FRONTEND_URL="http://localhost:5173"
npm start
```

```powershell
# Windows PowerShell
$env:ADMIN_PASSWORD="change-me-to-a-long-password"
$env:PORT="3001"
$env:FRONTEND_URL="http://localhost:5173"
npm start
```

The frontend expects the API at the same origin by default. For local dev with separate ports, set:

```bash
# frontend env
VITE_API_BASE=http://localhost:3001
```

## Admin

- URL: `http://localhost:5173/admin`
- Login: uses `ADMIN_PASSWORD` from the backend environment.
- Features: stats, payment list/filter, screenshot viewer, approve/reject, unlock token generation.
- Demo mode: if the backend is not running, the admin page can load sample data for UI review (demo password: `demo1234`).

### Admin API (server/admin)

Mounted at `/api/admin`:

- `POST /api/admin/login`
- `GET /api/admin/payments?status=pending|approved|rejected`
- `POST /api/admin/payments/:id/approve`
- `POST /api/admin/payments/:id/reject`
- `GET /api/admin/stats`

Public stats counter:

- `POST /api/stats/cv-created` (increments CV-created counter)

If Phase 3 did not mount the admin router, add this in the server entry:

```js
import { mountAdmin } from './admin/routes.js'
mountAdmin(app)
```

## Manual payment flow

1. User creates a CV.
2. User downloads free watermarked PDF, or chooses clean PDF (NPR 150).
3. User pays via eSewa/Khalti/bank and submits transaction ID + screenshot.
4. Admin verifies payment in `/admin` and approves it.
5. Backend marks payment approved and generates an unlock token.
6. User uses the unlock token/approved flow to download the clean PDF.

## Docs

- [docs/TESTING.md](docs/TESTING.md) — end-to-end test checklist
- [docs/DEPLOY.md](docs/DEPLOY.md) — deployment and backup steps
- [docs/LAUNCH.md](docs/LAUNCH.md) — first-customer plan for Nepal

## Notes

- Do not commit `.env` files or the SQLite database.
- SQLite and uploaded screenshots must be stored on persistent disk in production.
- Set a strong `ADMIN_PASSWORD` before deploying.
