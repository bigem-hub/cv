const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const config = require('./config');
const paymentsRouter = require('./routes/payments');

const app = express();

app.use(
  cors({
    origin: config.clientOrigin,
    credentials: false,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded screenshots (e.g. manual payment proofs).
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'cvnepal-server' });
});

app.use('/api/payments', paymentsRouter);

// Mount admin routes if present (Phase 4). Kept optional so the server still
// runs even if admin files are not available.
try {
  const adminRoutes = require('./admin/routes');
  if (adminRoutes && typeof adminRoutes.mountAdmin === 'function') {
    adminRoutes.mountAdmin(app);
  } else if (adminRoutes) {
    // Fallback: mount as a router at /api/admin
    app.use('/api/admin', adminRoutes);
  }
  console.log('Admin routes mounted.');
} catch (err) {
  console.warn('Admin routes not mounted:', err && err.message ? err.message : err);
}

// Friendly root
app.get('/', (_req, res) => {
  res.json({ ok: true, message: 'CVNepal API server' });
});

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[server error]', err);
  if (err && err.message && err.message.includes('Only image screenshots')) {
    return res.status(400).json({ error: err.message });
  }
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Screenshot is too large (max 5MB).' });
  }
  res.status(500).json({ error: 'Internal server error.' });
});

const port = config.port;
app.listen(port, () => {
  console.log(`CVNepal server listening on http://localhost:${port}`);
});

