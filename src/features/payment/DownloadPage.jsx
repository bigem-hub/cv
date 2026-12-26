import { Link } from 'react-router-dom'

/**
 * Placeholder page. Phase 3 will replace this file.
 */
export default function DownloadPage() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-card p-8 text-center">
        <p className="text-sm font-semibold text-primary-700 mb-2">Download</p>
        <h1 className="text-2xl font-bold text-ink mb-3">Coming next</h1>
        <p className="text-muted mb-6">
          The download and payment page is being set up. You&apos;ll be able to get your PDF here soon.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-xl bg-primary-700 px-5 py-3 text-white font-semibold hover:bg-primary-800 transition-colors"
        >
          Back to home
        </Link>
      </div>
    </div>
  )
}
