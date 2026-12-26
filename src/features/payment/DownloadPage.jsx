import { useEffect, useMemo, useRef, useState } from 'react';
import {
  createManualPayment,
  getPaymentConfig,
  getPaymentStatus,
  initiateEsewa,
  initiateKhalti,
  verifyEsewa,
  verifyKhalti,
  apiUrl,
} from './paymentApi';
import { formatExpiry, getUnlockState, saveUnlockToken } from './unlock';
import './DownloadPage.css';

const DEFAULT_AMOUNT = 150;
const POLL_INTERVAL_MS = 4000;

function safeParseJson(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function readCvDataFromLocalStorage() {
  const keys = ['cvnepal_cv_data', 'cvnepal_draft', 'cvData', 'cv_draft', 'draft'];
  for (const key of keys) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    const parsed = safeParseJson(raw);
    if (parsed && typeof parsed === 'object') {
      // Some stores wrap the actual CV under .data or .cvData
      if (parsed.data && typeof parsed.data === 'object') return parsed.data;
      if (parsed.cvData && typeof parsed.cvData === 'object') return parsed.cvData;
      return parsed;
    }
  }
  return null;
}

function readTemplateId() {
  const keys = ['cvnepal_template', 'cvnepal_selected_template', 'selectedTemplate', 'template'];
  for (const key of keys) {
    const value = localStorage.getItem(key);
    if (value && typeof value === 'string') return value;
  }
  return 'classic';
}

function persistTemplateId(id) {
  try {
    localStorage.setItem('cvnepal_template', id);
    localStorage.setItem('cvnepal_selected_template', id);
  } catch {
    // ignore
  }
}

function normalizeTemplates(mod) {
  if (!mod) return { list: [], map: {} };

  const list =
    (Array.isArray(mod.templateList) && mod.templateList) ||
    (Array.isArray(mod.templatesList) && mod.templatesList) ||
    (Array.isArray(mod.TEMPLATES) && mod.TEMPLATES) ||
    [];

  let map = {};
  if (mod.templates && typeof mod.templates === 'object' && !Array.isArray(mod.templates)) {
    map = mod.templates;
  } else if (mod.default && typeof mod.default === 'object') {
    // default could be a map or a single component
    if (typeof mod.default === 'function') {
      map = { default: mod.default };
    } else {
      map = mod.default;
    }
  }

  // If list is empty but map has entries, build a list.
  const builtList =
    list.length > 0
      ? list
      : Object.keys(map).map((id) => ({
          id,
          name: id.charAt(0).toUpperCase() + id.slice(1),
        }));

  return { list: builtList, map };
}

function resolveTemplateComponent(mod, templateId) {
  if (!mod) return null;
  const { map } = normalizeTemplates(mod);

  if (templateId && map[templateId]) return map[templateId];

  // Common named exports
  const namedCandidates = [
    templateId,
    templateId && `${templateId}Template`,
    templateId && `${templateId.charAt(0).toUpperCase()}${templateId.slice(1)}Template`,
    'ClassicTemplate',
    'ModernTemplate',
    'MinimalTemplate',
  ].filter(Boolean);

  for (const name of namedCandidates) {
    if (typeof mod[name] === 'function') return mod[name];
  }

  // Fallback: first component in map
  const first = Object.values(map).find((v) => typeof v === 'function');
  if (first) return first;

  // Fallback: default export if it's a component
  if (typeof mod.default === 'function') return mod.default;

  return null;
}

function buildTemplateOptions(mod, unlocked) {
  const { list, map } = normalizeTemplates(mod);
  const fallback = [
    { id: 'classic', name: 'Classic' },
    { id: 'modern', name: 'Modern' },
    { id: 'minimal', name: 'Minimal' },
  ];
  const base = list.length > 0 ? list : fallback;

  return base.map((t, index) => {
    const id = t.id || t.value || t.slug || `template-${index + 1}`;
    const name = t.name || t.label || id;
    // If templates declare "premium"/"locked", honor it but unlock when paid.
    const premium = Boolean(t.premium || t.locked || t.isPremium);
    return {
      id,
      name,
      premium,
      locked: premium && !unlocked,
      available: Boolean(map[id]) || list.length === 0,
    };
  });
}

function useQueryParams() {
  const [params, setParams] = useState(() => new URLSearchParams(window.location.search));
  useEffect(() => {
    const onPop = () => setParams(new URLSearchParams(window.location.search));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  return params;
}

export default function DownloadPage() {
  const previewRef = useRef(null);
  const query = useQueryParams();

  const [cvData, setCvData] = useState(null);
  const [templateId, setTemplateId] = useState(readTemplateId());
  const [templateModule, setTemplateModule] = useState(null);
  const [templateLoadError, setTemplateLoadError] = useState('');

  const [config, setConfig] = useState({
    amount: DEFAULT_AMOUNT,
    currency: 'NPR',
    methods: { esewa: { enabled: true }, khalti: { enabled: true }, manual: { enabled: true } },
  });

  const [unlock, setUnlock] = useState(() => getUnlockState());
  const [activeMethod, setActiveMethod] = useState('esewa');
  const [busyAction, setBusyAction] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Manual payment form
  const [manualTxnId, setManualTxnId] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualScreenshot, setManualScreenshot] = useState(null);
  const [manualPaymentId, setManualPaymentId] = useState('');
  const [manualStatus, setManualStatus] = useState('');

  // Gateway verify state
  const [gatewayNotice, setGatewayNotice] = useState('');

  const amount = config?.amount || DEFAULT_AMOUNT;

  // Load CV data (shared storage contract first, then localStorage fallbacks).
  useEffect(() => {
    let mounted = true;

    async function load() {
      // Try shared storage module (Phase 1 contract).
      try {
        const storage = await import('../../shared/storage.js');
        const getter =
          storage.getCvData ||
          storage.loadCvData ||
          storage.getDraft ||
          storage.loadDraft ||
          storage.getResume ||
          storage.loadResume;
        if (typeof getter === 'function') {
          const data = await getter();
          if (mounted && data && typeof data === 'object') {
            setCvData(data.data && typeof data.data === 'object' ? data.data : data);
            return;
          }
        }
        if (mounted && storage.default && typeof storage.default === 'object') {
          const d = storage.default;
          const data = d.cvData || d.draft || d.data || null;
          if (data) {
            setCvData(data);
            return;
          }
        }
      } catch {
        // storage module not ready; fall back below
      }

      const local = readCvDataFromLocalStorage();
      if (mounted) setCvData(local);
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  // Load templates module (Phase 2 contract).
  useEffect(() => {
    let mounted = true;
    async function loadTemplates() {
      try {
        const mod = await import('../builder/templates/index.js');
        if (mounted) {
          setTemplateModule(mod);
          setTemplateLoadError('');
        }
      } catch (e1) {
        try {
          const mod2 = await import('../builder/templates');
          if (mounted) {
            setTemplateModule(mod2);
            setTemplateLoadError('');
          }
        } catch (e2) {
          if (mounted) {
            setTemplateLoadError(
              'Template preview will appear once the builder templates are available.'
            );
          }
        }
      }
    }
    loadTemplates();
    return () => {
      mounted = false;
    };
  }, []);

  // Load payment config from server (source of truth for amount & manual display info).
  // Also respect shared config.js price if present (Phase 1 contract).
  useEffect(() => {
    let mounted = true;

    async function loadConfig() {
      // Try shared config.js for the price (Phase 1 contract).
      try {
        const shared = await import('../../shared/config.js');
        const sharedAmount =
          shared.PRICE_NPR ??
          shared.PAYMENT_AMOUNT_NPR ??
          shared.PAYMENT_AMOUNT ??
          shared.price ??
          shared?.default?.PRICE_NPR ??
          shared?.default?.PAYMENT_AMOUNT ??
          shared?.default?.price ??
          shared?.default?.payment?.amount;
        if (mounted && Number.isFinite(Number(sharedAmount)) && Number(sharedAmount) > 0) {
          setConfig((prev) => ({ ...prev, amount: Number(sharedAmount) }));
        }
      } catch {
        // shared config not available yet
      }

      // Server config overrides/provides manual payment display info.
      try {
        const cfg = await getPaymentConfig();
        if (mounted && cfg) setConfig((prev) => ({ ...prev, ...cfg }));
      } catch {
        // Server not reachable yet; keep defaults.
      }
    }

    loadConfig();
    return () => {
      mounted = false;
    };
  }, []);

  // Handle return from payment gateways.
  useEffect(() => {
    const gateway = query.get('gateway');
    const pid = query.get('pid');
    const pidx = query.get('pidx');
    const status = query.get('status');
    const encodedData = query.get('data'); // eSewa may append base64 data

    if (!gateway || !pid) return;
    if (status === 'failed') {
      setError('Payment was cancelled or failed. You can try again.');
      return;
    }

    let cancelled = false;
    async function verify() {
      setGatewayNotice('Verifying your payment...');
      setError('');
      try {
        let result;
        if (gateway === 'esewa') {
          result = await verifyEsewa({
            paymentId: pid,
            ...(encodedData ? { data: encodedData } : {}),
          });
        } else if (gateway === 'khalti') {
          result = await verifyKhalti({ paymentId: pid, ...(pidx ? { pidx } : {}) });
        } else {
          return;
        }

        if (cancelled) return;
        if (result?.unlockToken) {
          const next = saveUnlockToken(result.unlockToken);
          setUnlock(next);
          setGatewayNotice('Payment verified. Your clean PDF download is unlocked.');
          setMessage('Payment verified. Your clean PDF download is unlocked.');
        } else {
          setGatewayNotice('Payment could not be verified yet. If you paid, wait a moment and refresh.');
        }
      } catch (e) {
        if (!cancelled) {
          setError(e.message || 'Verification failed. If you paid, you can try refreshing this page.');
          setGatewayNotice('');
        }
      }
    }

    verify();
    return () => {
      cancelled = true;
    };
  }, [query]);

  // Poll manual payment status.
  useEffect(() => {
    if (!manualPaymentId) return;
    if (unlock.unlocked) return;

    let cancelled = false;
    let timer = null;

    const poll = async () => {
      try {
        const s = await getPaymentStatus(manualPaymentId);
        if (cancelled) return;
        setManualStatus(s.status || '');
        if ((s.status === 'approved' || s.status === 'paid') && s.unlockToken) {
          const next = saveUnlockToken(s.unlockToken);
          setUnlock(next);
          setMessage('Payment approved. Clean PDF download is now unlocked for 30 days.');
          return;
        }
        if (s.status === 'rejected') {
          setError('Payment was not approved. Please check your transaction ID and contact support.');
          return;
        }
      } catch {
        // transient errors are ignored during polling
      }
      timer = setTimeout(poll, POLL_INTERVAL_MS);
    };

    poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [manualPaymentId, unlock.unlocked]);

  const templateOptions = useMemo(
    () => buildTemplateOptions(templateModule, unlock.unlocked),
    [templateModule, unlock.unlocked]
  );

  const TemplateComponent = useMemo(
    () => resolveTemplateComponent(templateModule, templateId),
    [templateModule, templateId]
  );

  const onSelectTemplate = (id) => {
    setTemplateId(id);
    persistTemplateId(id);
  };

  const getPdfRenderer = async () => {
    // Phase 2 contract: src/features/builder/pdf.js exports renderCvToPdf
    try {
      const mod = await import('../builder/pdf.js');
      if (typeof mod.renderCvToPdf === 'function') return mod.renderCvToPdf;
      if (typeof mod.default === 'function') return mod.default;
    } catch (e1) {
      try {
        const mod2 = await import('../builder/pdf');
        if (typeof mod2.renderCvToPdf === 'function') return mod2.renderCvToPdf;
        if (typeof mod2.default === 'function') return mod2.default;
      } catch {
        // ignore
      }
    }
    throw new Error(
      'PDF export is not available yet. Please make sure the builder PDF module is loaded.'
    );
  };

  const handleDownload = async ({ watermark }) => {
    setError('');
    setMessage('');
    if (!previewRef.current) {
      setError('CV preview is not ready yet.');
      return;
    }
    setBusyAction(watermark ? 'free' : 'paid');
    try {
      const renderCvToPdf = await getPdfRenderer();
      await renderCvToPdf(previewRef.current, { watermark });
      setMessage(watermark ? 'Watermarked PDF downloaded.' : 'Clean PDF downloaded.');
    } catch (e) {
      setError(e.message || 'Could not generate the PDF.');
    } finally {
      setBusyAction('');
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!manualTxnId.trim()) {
      setError('Please enter the transaction ID.');
      return;
    }
    if (!manualPhone.trim()) {
      setError('Please enter your phone number.');
      return;
    }
    if (!manualScreenshot) {
      setError('Please upload a screenshot of the payment.');
      return;
    }

    setBusyAction('manual');
    try {
      const result = await createManualPayment({
        txnId: manualTxnId.trim(),
        phone: manualPhone.trim(),
        screenshot: manualScreenshot,
      });
      setManualPaymentId(result.id);
      setManualStatus(result.status || 'pending');
      setMessage('Payment submitted. Waiting for approval.');
    } catch (e2) {
      setError(e2.message || 'Could not submit payment.');
    } finally {
      setBusyAction('');
    }
  };

  const submitEsewaForm = (formUrl, fields) => {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = formUrl;
    Object.entries(fields || {}).forEach(([key, value]) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = String(value ?? '');
      form.appendChild(input);
    });
    document.body.appendChild(form);
    form.submit();
  };

  const handleEsewaPay = async () => {
    setError('');
    setMessage('');
    setBusyAction('esewa');
    try {
      const data = await initiateEsewa();
      if (!data?.formUrl || !data?.fields) {
        throw new Error('Invalid eSewa initiation response.');
      }
      // Persist the pending payment id so we can recover on return.
      try {
        localStorage.setItem('cvnepal_pending_payment', JSON.stringify({ gateway: 'esewa', id: data.paymentId }));
      } catch {
        // ignore
      }
      submitEsewaForm(data.formUrl, data.fields);
    } catch (e) {
      setError(e.message || 'Could not start eSewa payment.');
      setBusyAction('');
    }
  };

  const handleKhaltiPay = async () => {
    setError('');
    setMessage('');
    setBusyAction('khalti');
    try {
      const data = await initiateKhalti();
      if (!data?.payment_url) {
        throw new Error('Invalid Khalti initiation response.');
      }
      try {
        localStorage.setItem('cvnepal_pending_payment', JSON.stringify({ gateway: 'khalti', id: data.paymentId, pidx: data.pidx }));
      } catch {
        // ignore
      }
      window.location.href = data.payment_url;
    } catch (e) {
      setError(e.message || 'Could not start Khalti payment.');
      setBusyAction('');
    }
  };

  const manualConfig = config?.methods?.manual || {};
  const esewaEnabled = config?.methods?.esewa?.enabled !== false;
  const khaltiEnabled = config?.methods?.khalti?.enabled !== false;

  const showWaiting = manualPaymentId && !unlock.unlocked && manualStatus !== 'rejected';

  return (
    <div className="dl-page">
      <div className="dl-shell">
        <header className="dl-header">
          <div>
            <p className="dl-eyebrow">CVNepal</p>
            <h1 className="dl-title">Download your CV</h1>
            <p className="dl-subtitle">
              Preview your CV, download a free watermarked copy, or unlock a clean PDF for NPR {amount}.
            </p>
          </div>
          {unlock.unlocked ? (
            <div className="dl-badge dl-badge--unlocked">
              <span className="dl-badge-dot" />
              Unlocked
              {unlock.expiresAt ? <span className="dl-badge-exp">until {formatExpiry(unlock.expiresAt)}</span> : null}
            </div>
          ) : (
            <div className="dl-badge dl-badge--locked">Free preview</div>
          )}
        </header>

        {gatewayNotice ? <div className="dl-notice">{gatewayNotice}</div> : null}
        {message ? <div className="dl-notice dl-notice--success">{message}</div> : null}
        {error ? <div className="dl-notice dl-notice--error">{error}</div> : null}

        <div className="dl-layout">
          <section className="dl-preview-card">
            <div className="dl-card-head">
              <div>
                <h2 className="dl-card-title">Live preview</h2>
                <p className="dl-card-sub">This is how your CV will look in the selected template.</p>
              </div>
              <div className="dl-template-picker">
                <label className="dl-label" htmlFor="template-select">Template</label>
                <select
                  id="template-select"
                  className="dl-select"
                  value={templateId}
                  onChange={(e) => onSelectTemplate(e.target.value)}
                >
                  {templateOptions.map((t) => (
                    <option key={t.id} value={t.id} disabled={t.locked}>
                      {t.name}{t.premium && !unlock.unlocked ? ' (Premium)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="dl-preview-viewport">
              <div className="dl-preview-paper" ref={previewRef}>
                {TemplateComponent ? (
                  <TemplateComponent data={cvData || {}} cvData={cvData || {}} templateId={templateId} />
                ) : (
                  <div className="dl-preview-fallback">
                    <div className="dl-preview-fallback-inner">
                      <h3>{cvData?.personal?.fullName || cvData?.fullName || 'Your Name'}</h3>
                      <p className="dl-muted">
                        {cvData?.personal?.title || cvData?.title || 'Professional Title'}
                      </p>
                      <div className="dl-fallback-block">
                        <p className="dl-fallback-label">Preview</p>
                        <p className="dl-muted">
                          {templateLoadError ||
                            'Your CV preview will appear here when the builder template is available.'}
                        </p>
                      </div>
                      <div className="dl-fallback-block">
                        <p className="dl-fallback-label">Summary</p>
                        <p>
                          {cvData?.summary ||
                            cvData?.personal?.summary ||
                            'Add your details in the builder to see a full preview here. Your data stays in your browser.'}
                        </p>
                      </div>
                      <div className="dl-fallback-grid">
                        <div>
                          <p className="dl-fallback-label">Contact</p>
                          <p>{cvData?.personal?.email || cvData?.email || 'email@example.com'}</p>
                          <p>{cvData?.personal?.phone || cvData?.phone || '+977-98XXXXXXXX'}</p>
                          <p>{cvData?.personal?.location || cvData?.location || 'Kathmandu, Nepal'}</p>
                        </div>
                        <div>
                          <p className="dl-fallback-label">Skills</p>
                          <p className="dl-muted">
                            {(Array.isArray(cvData?.skills) && cvData.skills.length > 0
                              ? cvData.skills.map((s) => (typeof s === 'string' ? s : s?.name)).filter(Boolean).join(', ')
                              : 'Communication, Teamwork, Problem solving')}
                          </p>
                        </div>
                      </div>
                      <p className="dl-fallback-note">
                        Tip: complete your CV in the builder first, then come back here to download.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <p className="dl-privacy-note">
              <span className="dl-privacy-lock" aria-hidden="true">🔒</span>
              Your CV data stays in your browser. We only receive payment details needed to unlock your download.
            </p>
          </section>

          <section className="dl-actions-card">
            <div className="dl-card-head dl-card-head--stack">
              <div>
                <h2 className="dl-card-title">Get your PDF</h2>
                <p className="dl-card-sub">
                  {unlock.unlocked
                    ? 'Your unlock is active. Download a clean PDF with no watermark.'
                    : 'Choose a free watermarked download or pay to unlock a clean PDF.'}
                </p>
              </div>
            </div>

            {unlock.unlocked ? (
              <div className="dl-unlocked-box">
                <div className="dl-unlocked-icon">✓</div>
                <div>
                  <p className="dl-unlocked-title">Clean download unlocked</p>
                  <p className="dl-muted">
                    All templates are unlocked on this device
                    {unlock.expiresAt ? ` until ${formatExpiry(unlock.expiresAt)}` : ''}.
                  </p>
                </div>
              </div>
            ) : null}

            {unlock.unlocked ? (
              <div className="dl-action-block">
                <button
                  type="button"
                  className="dl-btn dl-btn--primary"
                  onClick={() => handleDownload({ watermark: false })}
                  disabled={busyAction !== ''}
                >
                  {busyAction === 'paid' ? 'Preparing PDF...' : 'Download clean PDF (no watermark)'}
                </button>
                <p className="dl-hint">No watermark. Ready to send to employers.</p>
              </div>
            ) : (
              <>
                <div className="dl-action-block">
                  <button
                    type="button"
                    className="dl-btn dl-btn--secondary"
                    onClick={() => handleDownload({ watermark: true })}
                    disabled={busyAction !== ''}
                  >
                    {busyAction === 'free' ? 'Preparing PDF...' : 'Download free PDF (with watermark)'}
                  </button>
                  <p className="dl-hint">Free. Includes a small CVNepal watermark.</p>
                </div>

                <div className="dl-divider"><span>unlock clean PDF</span></div>

                <div className="dl-pay-box">
                  <div className="dl-pay-head">
                    <div>
                      <p className="dl-pay-price">NPR {amount}</p>
                      <p className="dl-muted">One-time unlock for 30 days on this device.</p>
                    </div>
                    <div className="dl-pay-perks">
                      <span>No watermark</span>
                      <span>All templates</span>
                    </div>
                  </div>

                  <div className="dl-method-tabs">
                    {esewaEnabled ? (
                      <button
                        type="button"
                        className={`dl-method-tab ${activeMethod === 'esewa' ? 'is-active' : ''}`}
                        onClick={() => setActiveMethod('esewa')}
                      >
                        eSewa
                      </button>
                    ) : null}
                    {khaltiEnabled ? (
                      <button
                        type="button"
                        className={`dl-method-tab ${activeMethod === 'khalti' ? 'is-active' : ''}`}
                        onClick={() => setActiveMethod('khalti')}
                      >
                        Khalti
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className={`dl-method-tab ${activeMethod === 'manual' ? 'is-active' : ''}`}
                      onClick={() => setActiveMethod('manual')}
                    >
                      Pay manually
                    </button>
                  </div>

                  {activeMethod === 'esewa' ? (
                    <div className="dl-method-panel">
                      <p className="dl-muted">
                        Pay securely with eSewa. You’ll be redirected to eSewa and brought back here after payment.
                      </p>
                      <button
                        type="button"
                        className="dl-btn dl-btn--esewa"
                        onClick={handleEsewaPay}
                        disabled={busyAction !== ''}
                      >
                        {busyAction === 'esewa' ? 'Redirecting to eSewa...' : `Pay NPR ${amount} with eSewa`}
                      </button>
                      <p className="dl-hint">Sandbox/test mode supported via server configuration.</p>
                    </div>
                  ) : null}

                  {activeMethod === 'khalti' ? (
                    <div className="dl-method-panel">
                      <p className="dl-muted">
                        Pay with Khalti. You’ll be redirected to Khalti to complete the payment.
                      </p>
                      <button
                        type="button"
                        className="dl-btn dl-btn--khalti"
                        onClick={handleKhaltiPay}
                        disabled={busyAction !== ''}
                      >
                        {busyAction === 'khalti' ? 'Redirecting to Khalti...' : `Pay NPR ${amount} with Khalti`}
                      </button>
                      <p className="dl-hint">Sandbox/test mode supported via server configuration.</p>
                    </div>
                  ) : null}

                  {activeMethod === 'manual' ? (
                    <div className="dl-method-panel">
                      {showWaiting ? (
                        <div className="dl-waiting">
                          <div className="dl-waiting-spinner" aria-hidden="true" />
                          <div>
                            <p className="dl-waiting-title">Waiting for approval</p>
                            <p className="dl-muted">
                              We received your payment details (ID: <span className="dl-mono">{manualPaymentId.slice(0, 8)}…</span>).
                              This page checks automatically every few seconds.
                            </p>
                            <p className="dl-muted">
                              Status: <strong>{manualStatus || 'pending'}</strong>
                            </p>
                            <p className="dl-hint">
                              Keep this page open. Once approved, your clean download will unlock automatically.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="dl-muted">
                            Pay NPR {amount} to the number below, then submit your transaction ID and screenshot.
                            We’ll unlock your download after verifying.
                          </p>

                          <div className="dl-manual-payto">
                            <div className="dl-payto-item">
                              <span className="dl-payto-label">eSewa</span>
                              <span className="dl-payto-value">{manualConfig.esewaNumber || 'Set ESEWA_NUMBER in server .env'}</span>
                            </div>
                            <div className="dl-payto-item">
                              <span className="dl-payto-label">Khalti</span>
                              <span className="dl-payto-value">{manualConfig.khaltiNumber || 'Set KHALTI_NUMBER in server .env'}</span>
                            </div>
                          </div>

                          {manualConfig.qrPath ? (
                            <div className="dl-qr-wrap">
                              <img
                                src={manualConfig.qrPath.startsWith('http') ? manualConfig.qrPath : apiUrl(manualConfig.qrPath)}
                                alt="Payment QR code"
                                className="dl-qr"
                              />
                              <p className="dl-hint">Scan to pay, then submit the form below.</p>
                            </div>
                          ) : (
                            <p className="dl-hint">QR code can be configured by the owner (PAYMENT_QR_PATH).</p>
                          )}

                          <form className="dl-manual-form" onSubmit={handleManualSubmit}>
                            <label className="dl-field">
                              <span className="dl-label">Transaction ID / Reference</span>
                              <input
                                className="dl-input"
                                type="text"
                                value={manualTxnId}
                                onChange={(e) => setManualTxnId(e.target.value)}
                                placeholder="e.g. 1234567890"
                                required
                              />
                            </label>
                            <label className="dl-field">
                              <span className="dl-label">Your phone number</span>
                              <input
                                className="dl-input"
                                type="tel"
                                value={manualPhone}
                                onChange={(e) => setManualPhone(e.target.value)}
                                placeholder="98XXXXXXXX"
                                required
                              />
                            </label>
                            <label className="dl-field">
                              <span className="dl-label">Payment screenshot</span>
                              <input
                                className="dl-input dl-input--file"
                                type="file"
                                accept="image/*"
                                onChange={(e) => setManualScreenshot(e.target.files?.[0] || null)}
                                required
                              />
                              {manualScreenshot ? (
                                <span className="dl-file-name">{manualScreenshot.name}</span>
                              ) : null}
                            </label>
                            <button
                              type="submit"
                              className="dl-btn dl-btn--primary"
                              disabled={busyAction !== ''}
                            >
                              {busyAction === 'manual' ? 'Submitting...' : 'Submit for verification'}
                            </button>
                          </form>
                        </>
                      )}
                    </div>
                  ) : null}
                </div>
              </>
            ) : null}
          </section>
        </div>

        <footer className="dl-footer">
          <p>
            Need help? Make sure your CV details are correct before downloading. Payments are verified manually when using the manual option.
          </p>
        </footer>
      </div>
    </div>
  );
}
