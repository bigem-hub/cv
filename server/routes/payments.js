const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const config = require('../config');
const db = require('../db');

const router = express.Router();

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safe = String(file.originalname || 'screenshot')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(0, 80);
    const stamp = Date.now() + '-' + Math.round(Math.random() * 1e6);
    cb(null, stamp + '-' + safe);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const ok = /image\/(png|jpe?g|webp|gif)/i.test(file.mimetype);
    cb(ok ? null : new Error('Only image screenshots are allowed.'), ok);
  },
});

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function makeTxnId(prefix) {
  return `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
}

function signEsewa({ totalAmount, transactionUuid, productCode, secretKey }) {
  // eSewa v2 signature format:
  // total_amount=<total_amount>,transaction_uuid=<transaction_uuid>,product_code=<product_code>
  const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
  return crypto.createHmac('sha256', secretKey).update(message).digest('base64');
}

function safeDecodeEsewaData(encoded) {
  if (!encoded) return null;
  try {
    const json = Buffer.from(String(encoded), 'base64').toString('utf8');
    return JSON.parse(json);
  } catch {
    return null;
  }
}

async function fetchJson(url, options) {
  const res = await fetch(url, options);
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const err = new Error(data?.message || data?.detail || `HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

// Public, non-secret payment config for the frontend.
router.get('/config', (_req, res) => {
  res.json({
    amount: config.paymentAmount,
    currency: 'NPR',
    methods: {
      esewa: { enabled: true, mode: config.esewa.mode },
      khalti: { enabled: true, mode: config.khalti.mode },
      manual: {
        enabled: true,
        esewaNumber: config.manual.esewaNumber,
        khaltiNumber: config.manual.khaltiNumber,
        qrPath: config.manual.qrPath,
      },
    },
  });
});

// --- Manual payment ---
// multipart: txnId, phone, screenshot
router.post(
  '/manual',
  upload.single('screenshot'),
  asyncHandler(async (req, res) => {
    const txnId = String(req.body.txnId || '').trim();
    const phone = String(req.body.phone || '').trim();

    if (!txnId) {
      return res.status(400).json({ error: 'Transaction ID (txnId) is required.' });
    }
    if (!phone) {
      return res.status(400).json({ error: 'Phone number is required.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Payment screenshot is required.' });
    }

    const payment = db.createPayment({
      method: 'manual',
      amount: config.paymentAmount,
      status: 'pending',
      txnId,
      phone,
      screenshotPath: `/uploads/${req.file.filename}`,
      note: 'Awaiting manual verification',
      meta: {
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
      },
    });

    res.status(201).json({
      id: payment.id,
      status: payment.status,
      message: 'Payment submitted. We will verify it and unlock your download shortly.',
    });
  })
);

// --- Status polling ---
router.get(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const payment = db.getPayment(req.params.id);
    if (!payment) return res.status(404).json({ error: 'Payment not found.' });

    const payload = {
      id: payment.id,
      status: payment.status,
      method: payment.method,
      amount: payment.amount,
      createdAt: payment.createdAt,
    };

    if (payment.status === 'approved' || payment.status === 'paid') {
      payload.unlockToken = payment.unlockToken;
      payload.unlockedAt = payment.approvedAt || payment.paidAt || null;
    }

    res.json(payload);
  })
);

// --- eSewa v2 (sandbox/test) ---
// Returns the form URL + signed fields. Frontend submits a POST form to eSewa.
router.post(
  '/esewa/initiate',
  asyncHandler(async (req, res) => {
    const amount = config.paymentAmount;
    const transactionUuid = makeTxnId('cvnepal');
    const productCode = config.esewa.productCode;
    const secretKey = config.esewa.secretKey;

    if (!secretKey) {
      return res.status(500).json({ error: 'eSewa secret key is not configured.' });
    }

    const totalAmount = String(amount);
    const signature = signEsewa({
      totalAmount,
      transactionUuid,
      productCode,
      secretKey,
    });

    const payment = db.createPayment({
      method: 'esewa',
      amount,
      status: 'pending',
      txnId: transactionUuid,
      note: 'eSewa initiated',
      meta: { transactionUuid, productCode },
    });

    const successUrl = `${config.clientPublicUrl.replace(/\/$/, '')}/download?gateway=esewa&pid=${encodeURIComponent(payment.id)}`;
    const failureUrl = `${config.clientPublicUrl.replace(/\/$/, '')}/download?gateway=esewa&pid=${encodeURIComponent(payment.id)}&status=failed`;

    res.json({
      paymentId: payment.id,
      formUrl: config.esewa.formUrl,
      fields: {
        amount: totalAmount,
        tax_amount: '0',
        total_amount: totalAmount,
        transaction_uuid: transactionUuid,
        product_code: productCode,
        product_service_charge: '0',
        product_delivery_charge: '0',
        success_url: successUrl,
        failure_url: failureUrl,
        signed_field_names: 'total_amount,transaction_uuid,product_code',
        signature,
      },
    });
  })
);

// Verifies eSewa payment. Accepts:
// - { data } base64 payload from eSewa redirect, OR
// - { transaction_uuid, total_amount, paymentId } for status lookup
router.post(
  '/esewa/verify',
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    let decoded = null;
    if (body.data) decoded = safeDecodeEsewaData(body.data);

    const transactionUuid =
      body.transaction_uuid || body.transactionUuid || decoded?.transaction_uuid;
    const totalAmount =
      body.total_amount || body.totalAmount || decoded?.total_amount || config.paymentAmount;
    const productCode = body.product_code || decoded?.product_code || config.esewa.productCode;

    let payment = null;
    if (body.paymentId) payment = db.getPayment(String(body.paymentId));
    if (!payment && transactionUuid) payment = db.getPaymentByTxnId(String(transactionUuid));

    if (!transactionUuid) {
      return res.status(400).json({ error: 'transaction_uuid or data is required.' });
    }

    // If we already have a decoded success payload, trust-but-verify via status API.
    const statusUrl = new URL(config.esewa.statusUrl);
    statusUrl.searchParams.set('product_code', String(productCode));
    statusUrl.searchParams.set('total_amount', String(totalAmount));
    statusUrl.searchParams.set('transaction_uuid', String(transactionUuid));

    let statusData;
    try {
      statusData = await fetchJson(statusUrl.toString(), { method: 'GET' });
    } catch (err) {
      return res.status(502).json({
        error: 'Failed to verify with eSewa.',
        detail: err.message,
      });
    }

    const esewaStatus = String(statusData.status || '').toUpperCase();
    if (esewaStatus === 'COMPLETE') {
      if (!payment) {
        payment = db.createPayment({
          method: 'esewa',
          amount: Number(totalAmount) || config.paymentAmount,
          status: 'pending',
          txnId: String(transactionUuid),
          meta: { transactionUuid, productCode, verifiedVia: 'status-api' },
        });
      }
      const updated = db.markPaid(payment.id, {
        txnId: String(transactionUuid),
        meta: { ...(payment.meta || {}), esewa: statusData },
        note: 'Verified via eSewa status API',
      });
      return res.json({
        ok: true,
        status: updated.status,
        paymentId: updated.id,
        unlockToken: updated.unlockToken,
      });
    }

    if (payment) {
      db.updatePayment(payment.id, {
        status: 'pending',
        note: `eSewa status: ${esewaStatus || 'UNKNOWN'}`,
        meta: { ...(payment.meta || {}), lastEsewaStatus: statusData },
      });
    }

    return res.status(400).json({
      ok: false,
      status: esewaStatus || 'UNKNOWN',
      paymentId: payment ? payment.id : null,
      error: 'Payment not completed.',
    });
  })
);

// --- Khalti ePayment v2 (sandbox/test) ---
router.post(
  '/khalti/initiate',
  asyncHandler(async (req, res) => {
    const secretKey = config.khalti.secretKey;
    if (!secretKey) {
      return res.status(500).json({ error: 'Khalti secret key is not configured.' });
    }

    const amount = config.paymentAmount;
    const purchaseOrderId = makeTxnId('cvnepal');
    const purchaseOrderName = 'CVNepal CV Download';

    const payment = db.createPayment({
      method: 'khalti',
      amount,
      status: 'pending',
      txnId: purchaseOrderId,
      note: 'Khalti initiated',
      meta: { purchaseOrderId },
    });

    const returnUrl = `${config.khalti.returnUrl}${config.khalti.returnUrl.includes('?') ? '&' : '?'}pid=${encodeURIComponent(payment.id)}`;

    let data;
    try {
      data = await fetchJson(`${config.khalti.baseUrl.replace(/\/$/, '')}/epayment/initiate/`, {
        method: 'POST',
        headers: {
          Authorization: `Key ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          return_url: returnUrl,
          website_url: config.khalti.websiteUrl,
          amount: Math.round(amount * 100), // paisa
          purchase_order_id: purchaseOrderId,
          purchase_order_name: purchaseOrderName,
          customer_info: {
            name: req.body?.name || 'CVNepal Customer',
            email: req.body?.email || 'customer@example.com',
            phone: req.body?.phone || '9800000000',
          },
        }),
      });
    } catch (err) {
      db.updatePayment(payment.id, {
        status: 'rejected',
        note: `Khalti initiate failed: ${err.message}`,
        meta: { ...(payment.meta || {}), initiateError: err.data || err.message },
      });
      return res.status(502).json({
        error: 'Failed to initiate Khalti payment.',
        detail: err.message,
      });
    }

    db.updatePayment(payment.id, {
      meta: { ...(payment.meta || {}), pidx: data.pidx, khaltiInitiate: data },
    });

    res.json({
      paymentId: payment.id,
      pidx: data.pidx,
      payment_url: data.payment_url,
    });
  })
);

// Verifies Khalti payment. Accepts { pidx, paymentId } or { paymentId } (looks up stored pidx).
router.post(
  '/khalti/verify',
  asyncHandler(async (req, res) => {
    const secretKey = config.khalti.secretKey;
    if (!secretKey) {
      return res.status(500).json({ error: 'Khalti secret key is not configured.' });
    }

    const body = req.body || {};
    let payment = null;
    if (body.paymentId) payment = db.getPayment(String(body.paymentId));

    const pidx = body.pidx || payment?.meta?.pidx;
    if (!pidx) {
      return res.status(400).json({ error: 'pidx or paymentId with stored pidx is required.' });
    }

    let data;
    try {
      data = await fetchJson(`${config.khalti.baseUrl.replace(/\/$/, '')}/epayment/lookup/`, {
        method: 'POST',
        headers: {
          Authorization: `Key ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pidx }),
      });
    } catch (err) {
      return res.status(502).json({
        error: 'Failed to verify with Khalti.',
        detail: err.message,
      });
    }

    const status = String(data.status || '').toUpperCase();
    if (status === 'COMPLETED') {
      if (!payment) {
        // Try to locate by pidx
        const all = db.listPayments();
        payment = all.find((p) => p.meta && p.meta.pidx === pidx) || null;
      }
      if (!payment) {
        payment = db.createPayment({
          method: 'khalti',
          amount: config.paymentAmount,
          status: 'pending',
          txnId: String(pidx),
          meta: { pidx },
        });
      }
      const updated = db.markPaid(payment.id, {
        txnId: String(data.transaction_id || pidx),
        meta: { ...(payment.meta || {}), pidx, khalti: data },
        note: 'Verified via Khalti lookup API',
      });
      return res.json({
        ok: true,
        status: updated.status,
        paymentId: updated.id,
        unlockToken: updated.unlockToken,
      });
    }

    if (payment) {
      db.updatePayment(payment.id, {
        status: status === 'PENDING' ? 'pending' : payment.status,
        note: `Khalti status: ${status || 'UNKNOWN'}`,
        meta: { ...(payment.meta || {}), lastKhaltiLookup: data },
      });
    }

    return res.status(400).json({
      ok: false,
      status: status || 'UNKNOWN',
      paymentId: payment ? payment.id : null,
      error: 'Payment not completed.',
      detail: data,
    });
  })
);

module.exports = router;
