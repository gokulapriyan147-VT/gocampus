import { Routes, Route, Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import Landing from './pages/Landing'
import { Login, Signup, Forgot } from './pages/Auth'
import { DashboardShell, Overview } from './pages/Dashboard'
import GoSan from './pages/GoSan'
import { Notes, Questions, ExamPlanner, Coding, Internships, Cgpa, Campus, Projects, TimerPage, SettingsPage } from './pages/Modules'
import { useAuth } from './lib/auth'
import { Logo } from './components/ui'

function Protected() {
  const { user, guest, loading } = useAuth(); const { t } = useTranslation()
  if (loading) return <div className="grid min-h-screen place-items-center"><div className="text-center">
    <span className="grad mx-auto block h-12 w-12 animate-pulse rounded-3xl" /><p className="muted mt-4 font-medium">{t('loading')}</p></div></div>
  if (!user && !guest) return <Navigate to="/login" replace />
  return <DashboardShell />
}
function NotFound() {
  const { t } = useTranslation()
  return <div className="grid min-h-screen place-items-center px-4 text-center"><div><Logo />
    <h1 className="grad-text mt-6 font-grotesk text-7xl font-bold">404</h1>
    <p className="muted mt-2">This page does not exist on GoCampus.</p>
    <Link to="/" className="btn-primary mt-6">{t('backHome')}</Link></div></div>
}
export default function App() {
  return <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<Login />} />
    <Route path="/signup" element={<Signup />} />
    <Route path="/forgot-password" element={<Forgot />} />
    <Route path="/app" element={<Protected />}>
      <Route index element={<Overview />} />
      <Route path="notes" element={<Notes />} />
      <Route path="questions" element={<Questions />} />
      <Route path="gosan" element={<GoSan />} />
      <Route path="exams" element={<ExamPlanner />} />
      <Route path="coding" element={<Coding />} />
      <Route path="internships" element={<Internships />} />
      <Route path="cgpa" element={<Cgpa />} />
      <Route path="campus" element={<Campus />} />
      <Route path="projects" element={<Projects />} />
      <Route path="timer" element={<TimerPage />} />
      <Route path="settings" element={<SettingsPage />} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Routes>
}
