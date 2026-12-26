/**
 * Simple JSON-file database for CVNepal payments.
 * Phase 4 reads from the same store, so keep the schema stable.
 *
 * payments table:
 *   id, createdAt, method ('esewa'|'khalti'|'manual'),
 *   amount, status ('pending'|'approved'|'rejected'|'paid'),
 *   txnId, screenshotPath, phone, unlockToken, note
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'payments.json');

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({ payments: [] }, null, 2));
  }
}

function readStore() {
  ensureStore();
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  try {
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.payments)) return { payments: [] };
    return data;
  } catch {
    return { payments: [] };
  }
}

function writeStore(data) {
  ensureStore();
  const tmp = DB_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, DB_PATH);
}

function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return crypto.randomBytes(16).toString('hex');
}

function newUnlockToken() {
  return crypto.randomBytes(24).toString('hex');
}

function nowIso() {
  return new Date().toISOString();
}

function createPayment(fields) {
  const data = readStore();
  const payment = {
    id: newId(),
    createdAt: nowIso(),
    method: fields.method,
    amount: Number(fields.amount) || 0,
    status: fields.status || 'pending',
    txnId: fields.txnId || '',
    screenshotPath: fields.screenshotPath || '',
    phone: fields.phone || '',
    unlockToken: fields.unlockToken || '',
    note: fields.note || '',
    // Extra metadata for gateway flows (safe for Phase 4 to ignore).
    meta: fields.meta || {},
  };
  data.payments.push(payment);
  writeStore(data);
  return payment;
}

function getPayment(id) {
  const data = readStore();
  return data.payments.find((p) => p.id === id) || null;
}

function getPaymentByTxnId(txnId) {
  if (!txnId) return null;
  const data = readStore();
  return data.payments.find((p) => p.txnId === txnId) || null;
}

function updatePayment(id, patch) {
  const data = readStore();
  const idx = data.payments.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  data.payments[idx] = { ...data.payments[idx], ...patch, id: data.payments[idx].id };
  writeStore(data);
  return data.payments[idx];
}

function listPayments() {
  const data = readStore();
  // newest first
  return [...data.payments].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

function approvePayment(id, note) {
  const payment = getPayment(id);
  if (!payment) return null;
  const unlockToken = payment.unlockToken || newUnlockToken();
  return updatePayment(id, {
    status: 'approved',
    unlockToken,
    note: note !== undefined ? note : payment.note,
    approvedAt: nowIso(),
  });
}

function rejectPayment(id, note) {
  const payment = getPayment(id);
  if (!payment) return null;
  return updatePayment(id, {
    status: 'rejected',
    note: note !== undefined ? note : payment.note,
    rejectedAt: nowIso(),
  });
}

function markPaid(id, patch) {
  const payment = getPayment(id);
  if (!payment) return null;
  const unlockToken = payment.unlockToken || newUnlockToken();
  return updatePayment(id, {
    status: 'paid',
    unlockToken,
    paidAt: nowIso(),
    ...(patch || {}),
  });
}

module.exports = {
  DB_PATH,
  createPayment,
  getPayment,
  getPaymentByTxnId,
  updatePayment,
  listPayments,
  approvePayment,
  rejectPayment,
  markPaid,
  newUnlockToken,
};
