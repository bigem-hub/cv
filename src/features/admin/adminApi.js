/**
 * Admin API client.
 * - Uses relative /api by default (works when frontend is served behind same origin as backend).
 * - Set VITE_API_BASE (e.g. http://localhost:3001) to point at a separate backend.
 * - Falls back to local mock data when the backend is unreachable, so the UI is demoable
 *   before Phase 3's server is running.
 */

const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '')
const TOKEN_KEY = 'cvnepal_admin_token'

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function storeToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // ignore
  }
}

export function clearToken() {
  storeToken('')
}

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request(path, { method = 'GET', token, body, expectBlob = false } = {}) {
  const url = `${API_BASE}${path}`
  const res = await fetch(url, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...authHeaders(token),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  if (expectBlob) {
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(text || `Request failed (${res.status})`)
    }
    return res.blob()
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

export async function login(password) {
  return request('/api/admin/login', { method: 'POST', body: { password } })
}

export async function fetchPayments(token, status = '') {
  const q = status ? `?status=${encodeURIComponent(status)}` : ''
  return request(`/api/admin/payments${q}`, { token })
}

export async function fetchStats(token) {
  return request('/api/admin/stats', { token })
}

export async function approvePayment(token, id, note) {
  return request(`/api/admin/payments/${id}/approve`, {
    method: 'POST',
    token,
    body: note ? { note } : {},
  })
}

export async function rejectPayment(token, id, note) {
  return request(`/api/admin/payments/${id}/reject`, {
    method: 'POST',
    token,
    body: note ? { note } : {},
  })
}

export async function fetchScreenshotBlob(token, id) {
  return request(`/api/admin/payments/${id}/screenshot`, { token, expectBlob: true })
}

export function isNetworkError(err) {
  return err instanceof TypeError || /Failed to fetch|NetworkError|Load failed/i.test(String(err?.message))
}

// ---------- Mock data (used when backend is unavailable) ----------
const now = Date.now()
const iso = (minsAgo) => new Date(now - minsAgo * 60 * 1000).toISOString()

const MOCK_PAYMENTS = [
  {
    id: 104,
    createdAt: iso(12),
    method: 'eSewa',
    amount: 150,
    status: 'pending',
    txnId: 'ESW-9842210',
    screenshotPath: '',
    phone: '9800001234',
    unlockToken: null,
    note: 'Customer said paid from eSewa app',
  },
  {
    id: 103,
    createdAt: iso(55),
    method: 'Khalti',
    amount: 150,
    status: 'pending',
    txnId: 'KHL-77192',
    screenshotPath: '',
    phone: '9812345678',
    unlockToken: null,
    note: '',
  },
  {
    id: 105,
    createdAt: iso(30),
    method: 'eSewa (gateway)',
    amount: 150,
    status: 'paid',
    txnId: 'ESEWA-GW-55219',
    screenshotPath: '',
    phone: '9801112233',
    unlockToken: 'demo-unlock-105',
    note: 'Verified via eSewa status API',
  },
  {
    id: 102,
    createdAt: iso(180),
    method: 'Bank transfer',
    amount: 150,
    status: 'approved',
    txnId: 'NBL-2026-00091',
    screenshotPath: '',
    phone: '9841122334',
    unlockToken: 'demo-unlock-102',
    note: 'Verified in bank statement',
  },
  {
    id: 101,
    createdAt: iso(60 * 26),
    method: 'eSewa',
    amount: 150,
    status: 'rejected',
    txnId: 'ESW-100200',
    screenshotPath: '',
    phone: '9807654321',
    unlockToken: null,
    note: 'Amount did not match',
  },
]

export function createMockApi() {
  let payments = MOCK_PAYMENTS.map((p) => ({ ...p }))
  let nextId = 106
  let cvCreated = 37

  const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms))

  return {
    mode: 'mock',
    async login(password) {
      await delay()
      if (password !== 'demo1234') {
        const err = new Error('Invalid password (demo mode uses: demo1234)')
        err.status = 401
        throw err
      }
      return { ok: true, token: 'mock-token', expiresInHours: 12 }
    },
    async fetchPayments(_token, status = '') {
      await delay()
      const list = status ? payments.filter((p) => p.status === status) : payments
      return { payments: list.slice().sort((a, b) => b.id - a.id) }
    },
    async fetchStats() {
      await delay()
      const received = payments.filter((p) => p.status === 'approved' || p.status === 'paid')
      const pending = payments.filter((p) => p.status === 'pending')
      const rejected = payments.filter((p) => p.status === 'rejected')
      return {
        cvCreated,
        paymentsReceived: received.length,
        totalRevenueNpr: received.reduce((s, p) => s + Number(p.amount || 0), 0),
        pendingCount: pending.length,
        totalPayments: payments.length,
        rejectedCount: rejected.length,
      }
    },
    async approvePayment(_token, id, note) {
      await delay()
      payments = payments.map((p) =>
        p.id === id
          ? {
              ...p,
              status: 'approved',
              unlockToken: p.unlockToken || `demo-unlock-${id}-${Math.random().toString(36).slice(2, 8)}`,
              note: note ?? p.note,
            }
          : p,
      )
      return { ok: true, payment: payments.find((p) => p.id === id) }
    },
    async rejectPayment(_token, id, note) {
      await delay()
      payments = payments.map((p) =>
        p.id === id ? { ...p, status: 'rejected', note: note ?? p.note } : p,
      )
      return { ok: true, payment: payments.find((p) => p.id === id) }
    },
    async fetchScreenshotBlob() {
      await delay()
      // Return a tiny SVG as a "screenshot" placeholder.
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900">
  <rect width="100%" height="100%" fill="#f7f8fa"/>
  <rect x="40" y="40" width="520" height="820" rx="24" fill="#ffffff" stroke="#d9e6ff"/>
  <text x="300" y="120" font-size="28" text-anchor="middle" fill="#1a47ea" font-family="Arial">Payment Screenshot (Demo)</text>
  <text x="300" y="180" font-size="18" text-anchor="middle" fill="#5f6b7c" font-family="Arial">eSewa / Khalti / Bank receipt</text>
  <rect x="100" y="260" width="400" height="80" rx="12" fill="#eef4ff"/>
  <text x="300" y="310" font-size="22" text-anchor="middle" fill="#192b7f" font-family="Arial">NPR 150.00</text>
  <text x="300" y="420" font-size="16" text-anchor="middle" fill="#5f6b7c" font-family="Arial">Transaction confirmed</text>
  <text x="300" y="760" font-size="14" text-anchor="middle" fill="#9aa4b2" font-family="Arial">Demo placeholder - real screenshots come from uploads</text>
</svg>`
      return new Blob([svg], { type: 'image/svg+xml' })
    },
    // helper for demo
    bumpCvCreated() {
      cvCreated += 1
    },
  }
}


