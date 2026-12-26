import { useEffect, useRef } from 'react'

/**
 * Accessible-ish modal dialog. Keeps dependencies at zero.
 */
export default function Modal({ open, onClose, title, children, footer, maxWidth = 'max-w-lg' }) {
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    if (open) {
      // Prevent background scroll on mobile.
      const prev = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = prev
      }
    }
  }, [open])

  useEffect(() => {
    if (open) panelRef.current?.focus()
  }, [open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        tabIndex={-1}
        className={[
          'relative w-full bg-white rounded-2xl shadow-xl border border-gray-100',
          'max-h-[85vh] overflow-auto outline-none',
          maxWidth,
        ].join(' ')}
      >
        <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-ink pr-2">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 inline-flex items-center justify-center w-10 h-10 -mr-2 -mt-1 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-ink transition-colors"
            aria-label="Close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="p-5 sm:p-6">{children}</div>
        {footer && <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0">{footer}</div>}
      </div>
    </div>
  )
}
