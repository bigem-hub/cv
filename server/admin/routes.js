const fs = require('fs');
const path = require('path');
const express = require('express');
const {
  isPasswordConfigured,
  verifyPassword,
  signToken,
  rateLimitLogin,
  resetLoginAttempts,
  requireAdmin,
} = require('./auth');

const router = express.Router();

// Parse JSON bodies for admin routes (safe even if mounted globally too).
router.use(express.json({ limit: '200kb' }));

// ---------- DB access (Phase 3 JSON store) ----------
let db = null;
function getDb() {
  if (db) return db;
  try {
    // Phase 3 owns server/db.js (CommonJS JSON store).
    db = require('../db');
  } catch (err) {
    console.warn('[admin] Could not load ../db.js:', err && err.message ? err.message : err);
    db = null;
  }
  return db;
}

// ---------- Simple stats store (CV-created counter) ----------
const DATA_DIR = path.join(__dirname, '..', 'data');
const STATS_PATH = path.join(DATA_DIR, 'stats.json');

function ensureStatsStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STATS_PATH)) {
    fs.writeFileSync(STATS_PATH, JSON.stringify({ cvCreated: 0 }, null, 2));
  }
}

function readStats() {
  ensureStatsStore();
  try {
    const raw = fs.readFileSync(STATS_PATH, 'utf8');
    const data = JSON.parse(raw);
    return {
      cvCreated: Number(data.cvCreated) || 0,
    };
  } catch {
    return { cvCreated: 0 };
  }
}

function writeStats(stats) {
  ensureStatsStore();
  const tmp = STATS_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(stats, null, 2));
  fs.renameSync(tmp, STATS_PATH);
}

function incrementCvCreated() {
  const stats = readStats();
  stats.cvCreated = (Number(stats.cvCreated) || 0) + 1;
  writeStats(stats);
  return stats.cvCreated;
}

function normalizePayment(row) {
  if (!row) return row;
  return {
    id: row.id,
    createdAt: row.createdAt || null,
    method: row.method || null,
    amount: row.amount ?? null,
    status: row.status || null,
    txnId: row.txnId || null,
    screenshotPath: row.screenshotPath || null,
    phone: row.phone || null,
    unlockToken: row.unlockToken || null,
    note: row.note || null,
  };
}

function isUnlockedStatus(status) {
  const s = String(status || '').toLowerCase();
  return s === 'approved' || s === 'paid';
}

// ---------- Public-ish endpoint (no admin auth) ----------
// Spec asks for POST /api/stats/cv-created. When this router is mounted at
// /api/admin, this is reachable as /api/admin/cv-created. We also export a
// tiny public router below for mounting at /api/stats.
function handleCvCreated(_req, res) {
  try {
    const cvCreated = incrementCvCreated();
    return res.json({ ok: true, cvCreated });
  } catch (err) {
    console.error('[admin] cv-created error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

router.post('/cv-created', handleCvCreated);
router.post('/stats/cv-created', handleCvCreated);

// ---------- Login ----------
router.post('/login', rateLimitLogin, (req, res) => {
  if (!isPasswordConfigured()) {
    return res.status(503).json({
      error:
        'ADMIN_PASSWORD is not configured. Set a strong ADMIN_PASSWORD (min 6 chars) in the server environment.',
    });
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!verifyPassword(password)) {
    return res.status(401).json({ error: 'Invalid password' });
  }

  resetLoginAttempts(req);
  const token = signToken({ role: 'admin' });
  return res.json({ ok: true, token, expiresInHours: 12 });
});

// ---------- Protected admin routes ----------
router.use(requireAdmin);

router.get('/payments', (req, res) => {
  const store = getDb();
  if (!store || typeof store.listPayments !== 'function') {
    return res.status(503).json({ error: 'Payment store not ready (server/db.js missing).' });
  }

  const status = typeof req.query.status === 'string' ? req.query.status.trim().toLowerCase() : '';
  const allowed = new Set(['pending', 'approved', 'rejected', 'paid', '']);
  if (!allowed.has(status)) {
    return res.status(400).json({ error: 'Invalid status filter' });
  }

  let payments = store.listPayments().map(normalizePayment);
  if (status) {
    payments = payments.filter((p) => String(p.status || '').toLowerCase() === status);
  }
  return res.json({ payments });
});

router.get('/payments/:id', (req, res) => {
  const store = getDb();
  if (!store || typeof store.getPayment !== 'function') {
    return res.status(503).json({ error: 'Payment store not ready (server/db.js missing).' });
  }
  const payment = store.getPayment(String(req.params.id));
  if (!payment) return res.status(404).json({ error: 'Payment not found' });
  return res.json({ payment: normalizePayment(payment) });
});

router.get('/payments/:id/screenshot', (req, res) => {
  const store = getDb();
  if (!store || typeof store.getPayment !== 'function') {
    return res.status(503).json({ error: 'Payment store not ready (server/db.js missing).' });
  }
  const payment = store.getPayment(String(req.params.id));
  if (!payment) return res.status(404).json({ error: 'Payment not found' });
  if (!payment.screenshotPath) {
    return res.status(404).json({ error: 'No screenshot for this payment' });
  }

  const raw = String(payment.screenshotPath);
  // Stored as "/uploads/<file>" by Phase 3. Resolve safely under server/uploads.
  const uploadsDir = path.join(__dirname, '..', 'uploads');
  const filename = path.basename(raw);
  const absolute = path.join(uploadsDir, filename);

  if (!fs.existsSync(absolute)) {
    // Fall back to resolving the raw path relative to server/ for older records.
    const alt = path.isAbsolute(raw) ? raw : path.join(__dirname, '..', raw.replace(/^[/\\]+/, ''));
    if (!fs.existsSync(alt)) {
      return res.status(404).json({ error: 'Screenshot file not found on disk', path: raw });
    }
    return res.sendFile(path.resolve(alt));
  }
  return res.sendFile(path.resolve(absolute));
});

router.post('/payments/:id/approve', (req, res) => {
  const store = getDb();
  if (!store || typeof store.approvePayment !== 'function') {
    return res.status(503).json({ error: 'Payment store not ready (server/db.js missing).' });
  }

  const id = String(req.params.id);
  const existing = store.getPayment(id);
  if (!existing) return res.status(404).json({ error: 'Payment not found' });

  const note = typeof req.body?.note === 'string' ? req.body.note : undefined;
  const updated = store.approvePayment(id, note);
  if (!updated) return res.status(404).json({ error: 'Payment not found' });
  return res.json({ ok: true, payment: normalizePayment(updated) });
});

router.post('/payments/:id/reject', (req, res) => {
  const store = getDb();
  if (!store || typeof store.rejectPayment !== 'function') {
    return res.status(503).json({ error: 'Payment store not ready (server/db.js missing).' });
  }

  const id = String(req.params.id);
  const existing = store.getPayment(id);
  if (!existing) return res.status(404).json({ error: 'Payment not found' });

  const note = typeof req.body?.note === 'string' ? req.body.note : undefined;
  const updated = store.rejectPayment(id, note);
  if (!updated) return res.status(404).json({ error: 'Payment not found' });
  return res.json({ ok: true, payment: normalizePayment(updated) });
});

router.get('/stats', (req, res) => {
  const store = getDb();
  if (!store || typeof store.listPayments !== 'function') {
    return res.status(503).json({ error: 'Payment store not ready (server/db.js missing).' });
  }

  const stats = readStats();
  const payments = store.listPayments();

  const approvedOrPaid = payments.filter((p) => isUnlockedStatus(p.status));
  const pending = payments.filter((p) => String(p.status || '').toLowerCase() === 'pending');
  const rejected = payments.filter((p) => String(p.status || '').toLowerCase() === 'rejected');
  const totalRevenueNpr = approvedOrPaid.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  return res.json({
    cvCreated: Number(stats.cvCreated) || 0,
    paymentsReceived: approvedOrPaid.length,
    totalRevenueNpr,
    pendingCount: pending.length,
    totalPayments: payments.length,
    rejectedCount: rejected.length,
  });
});

module.exports = router;

// A tiny router for the public CV-created counter, meant to be mounted at /api/stats.
// This satisfies the spec's "POST /api/stats/cv-created" while keeping admin routes protected.
const publicStatsRouter = express.Router();
publicStatsRouter.use(express.json({ limit: '20kb' }));
publicStatsRouter.post('/cv-created', handleCvCreated);

module.exports.publicStatsRouter = publicStatsRouter;

// Convenience helper for Phase 3 (or manual wiring) to mount everything.
// Usage in server entry:
//   const { mountAdmin } = require('./admin/routes');
//   mountAdmin(app);
function mountAdmin(app) {
  app.use('/api/admin', router);
  app.use('/api/stats', publicStatsRouter);
}

module.exports.mountAdmin = mountAdmin;
