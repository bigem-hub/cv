import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  login as apiLogin,
  fetchPayments as apiFetchPayments,
  fetchStats as apiFetchStats,
  approvePayment as apiApprovePayment,
  rejectPayment as apiRejectPayment,
  fetchScreenshotBlob as apiFetchScreenshotBlob,
  getStoredToken,
  storeToken,
  clearToken,
  isNetworkError,
  createMockApi,
} from './adminApi.js'

const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'paid', label: 'Paid (gateway)' },
  { value: 'rejected', label: 'Rejected' },
]

function formatNpr(amount) {
  const n = Number(amount || 0)
  return `NPR ${n.toLocaleString('en-NP')}`
}

function formatDate(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleString('en-NP', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function statusBadge(status) {
  const s = String(status || '').toLowerCase()
  if (s === 'approved' || s === 'paid') return 'bg-emerald-100 text-emerald-800 ring-emerald-200'
  if (s === 'rejected') return 'bg-rose-100 text-rose-800 ring-rose-200'
  return 'bg-amber-100 text-amber-800 ring-amber-200'
}

function statusLabel(status) {
  const s = String(status || 'pending').toLowerCase()
  if (s === 'paid') return 'Paid'
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function StatCard({ label, value, hint, tone = 'default' }) {
  const toneClass =
    tone === 'warn'
      ? 'border-amber-200 bg-amber-50'
      : tone === 'good'
        ? 'border-emerald-200 bg-emerald-50'
        : 'border-slate-200 bg-white'
  return (
    <div className={`rounded-2xl border ${toneClass} p-4 shadow-sm`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  )
}

function LoginScreen({ onLogin, busy, error, notice, onDemo }) {
  const [password, setPassword] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!password.trim() || busy) return
    onLogin(password)
  }

  return (
    <div className="min-h-screen bg-surface px-4 py-10 text-ink">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 text-xl font-bold text-white shadow-card">
            CV
          </div>
          <h1 className="text-2xl font-bold text-slate-900">CVNepal Admin</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in to review payments and unlock clean CV downloads.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-slate-700">
                Admin password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base text-slate-900 outline-none ring-primary-200 transition focus:border-primary-400 focus:ring-4"
                placeholder="Enter admin password"
                disabled={busy}
              />
            </div>

            {error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            ) : null}
            {notice ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                {notice}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={busy || !password.trim()}
              className="w-full rounded-xl bg-primary-600 px-4 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onDemo}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Use demo mode (no backend)
            </button>
            <p className="mt-2 text-center text-xs text-slate-500">
              Demo password: <span className="font-mono">demo1234</span>
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Tip: set <span className="font-mono">ADMIN_PASSWORD</span> on the server before going live.
        </p>
      </div>
    </div>
  )
}

function ScreenshotModal({ open, url, title, onClose, loading, error }) {
  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Payment screenshot"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Payment screenshot</h3>
            <p className="text-xs text-slate-500">{title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
        <div className="flex-1 overflow-auto bg-slate-100 p-3 sm:p-5">
          {loading ? (
            <div className="flex min-h-[240px] items-center justify-center text-sm text-slate-600">
              Loading screenshot…
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : url ? (
            <img
              src={url}
              alt="Payment screenshot"
              className="mx-auto max-h-[72vh] w-auto max-w-full rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
            />
          ) : (
            <div className="flex min-h-[240px] items-center justify-center text-sm text-slate-600">
              No screenshot available for this payment.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function PaymentCard({ payment, onApprove, onReject, onViewScreenshot, busy }) {
  const p = payment
  const canAct = String(p.status).toLowerCase() === 'pending'

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-900">#{p.id}</span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusBadge(p.status)}`}
            >
              {statusLabel(p.status)}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              {p.method || '—'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">{formatDate(p.createdAt)}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-slate-900">{formatNpr(p.amount)}</p>
          <p className="text-xs text-slate-500">Txn: {p.txnId || '—'}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
        <div className="rounded-xl bg-slate-50 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Phone</p>
          <p className="mt-0.5 break-words font-medium text-slate-800">{p.phone || '—'}</p>
        </div>
        <div className="rounded-xl bg-slate-50 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Unlock token</p>
          <p className="mt-0.5 break-all font-mono text-xs text-slate-800">{p.unlockToken || '—'}</p>
        </div>
      </div>

      {p.note ? (
        <div className="mt-3 rounded-xl border border-slate-100 bg-white px-3 py-2 text-sm text-slate-700">
          <span className="font-medium text-slate-500">Note: </span>
          {p.note}
        </div>
      ) : null}

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          onClick={() => onViewScreenshot(p)}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          View screenshot
        </button>
        <button
          type="button"
          onClick={() => onApprove(p)}
          disabled={!canAct || busy}
          className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? 'Working…' : 'Approve'}
        </button>
        <button
          type="button"
          onClick={() => onReject(p)}
          disabled={!canAct || busy}
          className="inline-flex items-center justify-center rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reject
        </button>
      </div>
      {!canAct ? (
        <p className="mt-2 text-xs text-slate-500">
          This payment is already {statusLabel(p.status).toLowerCase()}.
        </p>
      ) : null}
    </div>
  )
}

export default function AdminPage() {
  const [token, setToken] = useState(() => getStoredToken())
  const [mode, setMode] = useState('real') // 'real' | 'mock'
  const [mockApi, setMockApi] = useState(null)

  const [loginBusy, setLoginBusy] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [loginNotice, setLoginNotice] = useState('')

  const [stats, setStats] = useState(null)
  const [payments, setPayments] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [actionBusyId, setActionBusyId] = useState(null)
  const [flash, setFlash] = useState(null)

  const [shotOpen, setShotOpen] = useState(false)
  const [shotUrl, setShotUrl] = useState('')
  const [shotTitle, setShotTitle] = useState('')
  const [shotLoading, setShotLoading] = useState(false)
  const [shotError, setShotError] = useState('')

  const api = useMemo(() => {
    if (mode === 'mock') return mockApi
    return {
      mode: 'real',
      login: apiLogin,
      fetchPayments: apiFetchPayments,
      fetchStats: apiFetchStats,
      approvePayment: apiApprovePayment,
      rejectPayment: apiRejectPayment,
      fetchScreenshotBlob: apiFetchScreenshotBlob,
    }
  }, [mode, mockApi])

  const isAuthed = Boolean(token) || mode === 'mock'

  const showFlash = useCallback((type, message) => {
    setFlash({ type, message })
    window.setTimeout(() => {
      setFlash((current) => (current?.message === message ? null : current))
    }, 3500)
  }, [])

  const handleLogout = useCallback(() => {
    clearToken()
    setToken('')
    setMode('real')
    setMockApi(null)
    setStats(null)
    setPayments([])
    setLoginError('')
    setLoginNotice('')
  }, [])

  const loadDashboard = useCallback(
    async (activeToken, activeFilter = statusFilter) => {
      setLoading(true)
      setLoadError('')
      try {
        const [statsData, paymentsData] = await Promise.all([
          api.fetchStats(activeToken),
          api.fetchPayments(activeToken, activeFilter),
        ])
        setStats(statsData)
        setPayments(Array.isArray(paymentsData.payments) ? paymentsData.payments : [])
      } catch (err) {
        if (err?.status === 401) {
          handleLogout()
          setLoginError('Session expired. Please sign in again.')
          return
        }
        setLoadError(err?.message || 'Failed to load admin data.')
      } finally {
        setLoading(false)
      }
    },
    [api, handleLogout, statusFilter],
  )

  useEffect(() => {
    if (!isAuthed) return
    loadDashboard(token, statusFilter)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthed, token, mode, statusFilter])

  async function handleLogin(password) {
    setLoginBusy(true)
    setLoginError('')
    setLoginNotice('')
    try {
      const data = await apiLogin(password)
      const newToken = data.token
      if (!newToken) throw new Error('Login succeeded but no token was returned.')
      storeToken(newToken)
      setToken(newToken)
      setMode('real')
      setMockApi(null)
      showFlash('success', 'Signed in.')
    } catch (err) {
      if (isNetworkError(err)) {
        setLoginError('Could not reach the backend API.')
        setLoginNotice('If the server is not running yet, use demo mode to review the admin UI.')
      } else {
        setLoginError(err?.message || 'Login failed.')
      }
    } finally {
      setLoginBusy(false)
    }
  }

  async function handleDemo() {
    const demo = createMockApi()
    setLoginBusy(true)
    setLoginError('')
    setLoginNotice('')
    try {
      await demo.login('demo1234')
      setMockApi(demo)
      setMode('mock')
      setToken('mock-token')
      showFlash('success', 'Demo mode enabled.')
    } finally {
      setLoginBusy(false)
    }
  }

  async function handleApprove(payment) {
    const ok = window.confirm(`Approve payment #${payment.id} (${formatNpr(payment.amount)}) and generate an unlock token?`)
    if (!ok) return
    const note = window.prompt('Optional note for this approval (leave blank to keep current note):', payment.note || '')
    if (note === null) return
    setActionBusyId(payment.id)
    try {
      const res = await api.approvePayment(token, payment.id, note)
      const updated = res.payment
      setPayments((prev) => prev.map((p) => (p.id === payment.id ? { ...p, ...updated } : p)))
      showFlash('success', `Payment #${payment.id} approved. Unlock token: ${updated?.unlockToken || 'generated'}`)
      // refresh stats
      const statsData = await api.fetchStats(token)
      setStats(statsData)
    } catch (err) {
      if (err?.status === 401) {
        handleLogout()
        setLoginError('Session expired. Please sign in again.')
        return
      }
      showFlash('error', err?.message || 'Failed to approve payment.')
    } finally {
      setActionBusyId(null)
    }
  }

  async function handleReject(payment) {
    const ok = window.confirm(`Reject payment #${payment.id}?`)
    if (!ok) return
    const note = window.prompt('Reason / note for rejection (optional):', payment.note || '')
    if (note === null) return
    setActionBusyId(payment.id)
    try {
      const res = await api.rejectPayment(token, payment.id, note)
      const updated = res.payment
      setPayments((prev) => prev.map((p) => (p.id === payment.id ? { ...p, ...updated } : p)))
      showFlash('success', `Payment #${payment.id} rejected.`)
      const statsData = await api.fetchStats(token)
      setStats(statsData)
    } catch (err) {
      if (err?.status === 401) {
        handleLogout()
        setLoginError('Session expired. Please sign in again.')
        return
      }
      showFlash('error', err?.message || 'Failed to reject payment.')
    } finally {
      setActionBusyId(null)
    }
  }

  async function handleViewScreenshot(payment) {
    setShotOpen(true)
    setShotTitle(`Payment #${payment.id} · ${payment.method || 'Payment'} · ${formatNpr(payment.amount)}`)
    setShotError('')
    setShotLoading(true)

    // Revoke previous blob URL.
    setShotUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return ''
    })

    try {
      if (!payment.screenshotPath && mode !== 'mock') {
        setShotError('No screenshot was uploaded for this payment.')
        return
      }
      const blob = await api.fetchScreenshotBlob(token, payment.id)
      const url = URL.createObjectURL(blob)
      setShotUrl(url)
    } catch (err) {
      if (err?.status === 401) {
        setShotOpen(false)
        handleLogout()
        setLoginError('Session expired. Please sign in again.')
        return
      }
      setShotError(err?.message || 'Could not load screenshot.')
    } finally {
      setShotLoading(false)
    }
  }

  function closeScreenshot() {
    setShotOpen(false)
    setShotError('')
    setShotLoading(false)
    setShotUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return ''
    })
  }

  async function copyUnlockToken(payment) {
    const value = payment.unlockToken
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      showFlash('success', `Unlock token copied for payment #${payment.id}.`)
    } catch {
      window.prompt('Copy unlock token:', value)
    }
  }

  if (!isAuthed) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        busy={loginBusy}
        error={loginError}
        notice={loginNotice}
        onDemo={handleDemo}
      />
    )
  }

  return (
    <div className="min-h-screen bg-surface text-ink">
      <div className="border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">CVNepal Admin</h1>
              <span className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 ring-1 ring-inset ring-primary-100">
                {mode === 'mock' ? 'Demo mode' : 'Live'}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Review manual payments, approve unlocks, and track CVNepal activity.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadDashboard(token, statusFilter)}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Log out
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6">
        {flash ? (
          <div
            className={`mb-4 rounded-2xl border px-4 py-3 text-sm ${
              flash.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            {flash.message}
          </div>
        ) : null}

        {mode === 'mock' ? (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span className="font-semibold">Demo mode:</span> showing sample data because the backend is not connected.
            Real approvals will work when the Phase 3 server is running and{' '}
            <span className="font-mono">ADMIN_PASSWORD</span> is set.
          </div>
        ) : null}

        {loadError ? (
          <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {loadError}
          </div>
        ) : null}

        <section aria-label="Stats" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="CVs created" value={stats?.cvCreated ?? '—'} hint="Total CVs started" />
          <StatCard
            label="Payments received"
            value={stats?.paymentsReceived ?? '—'}
            hint="Approved payments"
            tone="good"
          />
          <StatCard
            label="Revenue"
            value={stats ? formatNpr(stats.totalRevenueNpr) : '—'}
            hint="Approved total"
          />
          <StatCard
            label="Pending"
            value={stats?.pendingCount ?? '—'}
            hint="Needs review"
            tone={Number(stats?.pendingCount || 0) > 0 ? 'warn' : 'default'}
          />
        </section>

        <section className="mt-6">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Payments</h2>
              <p className="text-sm text-slate-600">
                Approve a payment to generate an unlock token for the customer.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="text-sm font-medium text-slate-700">
                <span className="mb-1 block sm:mb-0 sm:mr-2 sm:inline">Status</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none ring-primary-200 focus:border-primary-400 focus:ring-4 sm:w-auto"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="text-sm text-slate-500">
                {loading ? 'Loading…' : `${payments.length} payment${payments.length === 1 ? '' : 's'}`}
              </div>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {payments.length === 0 && !loading ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">
                No payments found for this filter.
              </div>
            ) : null}
            {payments.map((p) => (
              <div key={p.id} className="space-y-2">
                <PaymentCard
                  payment={p}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  onViewScreenshot={handleViewScreenshot}
                  busy={actionBusyId === p.id}
                />
                {p.unlockToken ? (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => copyUnlockToken(p)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50"
                    >
                      Copy unlock token
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Payment</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Customer</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Amount</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Unlock token</th>
                    <th className="px-4 py-3 text-right font-semibold text-slate-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {payments.length === 0 && !loading ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                        No payments found for this filter.
                      </td>
                    </tr>
                  ) : null}
                  {payments.map((p) => {
                    const canAct = String(p.status).toLowerCase() === 'pending'
                    const busy = actionBusyId === p.id
                    return (
                      <tr key={p.id} className="align-top hover:bg-slate-50/70">
                        <td className="px-4 py-4">
                          <div className="font-semibold text-slate-900">#{p.id}</div>
                          <div className="mt-0.5 text-xs text-slate-500">{formatDate(p.createdAt)}</div>
                          <div className="mt-2 text-xs text-slate-600">
                            <span className="font-medium">{p.method || '—'}</span>
                            {p.txnId ? <span className="text-slate-400"> · </span> : null}
                            {p.txnId ? <span className="font-mono">{p.txnId}</span> : null}
                          </div>
                          {p.note ? (
                            <div className="mt-2 max-w-xs text-xs text-slate-500">
                              <span className="font-medium">Note:</span> {p.note}
                            </div>
                          ) : null}
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          <div className="font-medium">{p.phone || '—'}</div>
                          <div className="mt-1 text-xs text-slate-500">Phone</div>
                        </td>
                        <td className="px-4 py-4 font-semibold text-slate-900">{formatNpr(p.amount)}</td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusBadge(p.status)}`}
                          >
                            {statusLabel(p.status)}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          {p.unlockToken ? (
                            <div className="flex items-center gap-2">
                              <span className="max-w-[180px] truncate font-mono text-xs text-slate-700" title={p.unlockToken}>
                                {p.unlockToken}
                              </span>
                              <button
                                type="button"
                                onClick={() => copyUnlockToken(p)}
                                className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                Copy
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex min-w-[220px] justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleViewScreenshot(p)}
                              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Screenshot
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApprove(p)}
                              disabled={!canAct || busy}
                              className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReject(p)}
                              disabled={!canAct || busy}
                              className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <p className="mt-6 text-xs text-slate-500">
          Manual flow: customer pays via QR/wallet/bank, submits screenshot, you verify and approve, then share the unlock token.
        </p>
      </main>

      <ScreenshotModal
        open={shotOpen}
        url={shotUrl}
        title={shotTitle}
        loading={shotLoading}
        error={shotError}
        onClose={closeScreenshot}
      />
    </div>
  )
}

