import { Link } from 'react-router-dom'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-ink mb-4">CVNepal</h1>
        <p className="text-muted mb-6">Make a professional CV in 5 minutes.</p>
        <Link
          to="/create"
          className="inline-flex items-center justify-center rounded-xl bg-primary-700 px-6 py-3 text-white font-semibold hover:bg-primary-800 transition-colors"
        >
          Create my CV
        </Link>
      </div>
    </div>
  )
}
