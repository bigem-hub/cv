import { Navigate, Route, Routes } from 'react-router-dom'
import LandingPage from './features/landing/LandingPage'
import BuilderPage from './features/builder/BuilderPage'
import DownloadPage from './features/payment/DownloadPage'
import AdminPage from './features/admin/AdminPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/create" element={<BuilderPage />} />
      <Route path="/download" element={<DownloadPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
