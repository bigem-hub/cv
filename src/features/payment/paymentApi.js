const RAW_BASE =
  import.meta?.env?.VITE_API_BASE_URL ||
  (typeof window !== 'undefined' &&
  (window.location.port === '5173' || window.location.port === '4173')
    ? `${window.location.protocol}//${window.location.hostname}:3001`
    : '');
const BASE = RAW_BASE.replace(/\/$/, '');

async function parseResponse(res) {
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const message = data?.error || data?.message || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export function apiUrl(path) {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${p}`;
}

export async function getPaymentConfig() {
  const res = await fetch(apiUrl('/api/payments/config'));
  return parseResponse(res);
}

export async function createManualPayment({ txnId, phone, screenshot }) {
  const form = new FormData();
  form.append('txnId', txnId);
  form.append('phone', phone);
  form.append('screenshot', screenshot);

  const res = await fetch(apiUrl('/api/payments/manual'), {
    method: 'POST',
    body: form,
  });
  return parseResponse(res);
}

export async function getPaymentStatus(id) {
  const res = await fetch(apiUrl(`/api/payments/${encodeURIComponent(id)}/status`));
  return parseResponse(res);
}

export async function initiateEsewa() {
  const res = await fetch(apiUrl('/api/payments/esewa/initiate'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  return parseResponse(res);
}

export async function verifyEsewa(payload) {
  const res = await fetch(apiUrl('/api/payments/esewa/verify'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function initiateKhalti() {
  const res = await fetch(apiUrl('/api/payments/khalti/initiate'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  return parseResponse(res);
}

export async function verifyKhalti(payload) {
  const res = await fetch(apiUrl('/api/payments/khalti/verify'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}
