const UNLOCK_KEY = 'cvnepal_unlock';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export function getUnlockState() {
  try {
    const raw = localStorage.getItem(UNLOCK_KEY);
    if (!raw) return { unlocked: false, token: null, expiresAt: null };
    const data = JSON.parse(raw);
    if (!data || !data.token || !data.expiresAt) {
      return { unlocked: false, token: null, expiresAt: null };
    }
    const expiresAt = Number(data.expiresAt);
    if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
      localStorage.removeItem(UNLOCK_KEY);
      return { unlocked: false, token: null, expiresAt: null };
    }
    return {
      unlocked: true,
      token: String(data.token),
      expiresAt,
      unlockedAt: data.unlockedAt || null,
    };
  } catch {
    return { unlocked: false, token: null, expiresAt: null };
  }
}

export function saveUnlockToken(token) {
  const now = Date.now();
  const record = {
    token: String(token),
    unlockedAt: now,
    expiresAt: now + THIRTY_DAYS_MS,
  };
  localStorage.setItem(UNLOCK_KEY, JSON.stringify(record));
  return getUnlockState();
}

export function clearUnlock() {
  localStorage.removeItem(UNLOCK_KEY);
}

export function formatExpiry(expiresAt) {
  if (!expiresAt) return '';
  try {
    return new Date(expiresAt).toLocaleDateString('en-NP', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}
