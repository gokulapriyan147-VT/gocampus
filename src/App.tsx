import { Routes, Route, Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { MotionConfig } from 'framer-motion'
import Landing from './pages/Landing'
const load = <M,>(f: () => Promise<M>, k: keyof M) => lazy(async () => ({ default: (await f())[k] as React.ComponentType }))
const auth = () => import('./pages/Auth'), dash = () => import('./pages/Dashboard'), mods = () => import('./pages/Modules')
const Login = load(auth, 'Login'), Signup = load(auth, 'Signup'), Forgot = load(auth, 'Forgot')
const DashboardShell = load(dash, 'DashboardShell'), Overview = load(dash, 'Overview')
const GoSan = lazy(() => import('./pages/GoSan'))
const Notes = load(mods, 'Notes')
const Questions = load(mods, 'Questions')
const ExamPlanner = load(mods, 'ExamPlanner')
const Coding = load(mods, 'Coding')
const Internships = load(mods, 'Internships')
const Cgpa = load(mods, 'Cgpa')
const Campus = load(mods, 'Campus')
const Projects = load(mods, 'Projects')
const TimerPage = load(mods, 'TimerPage')
const SettingsPage = load(mods, 'SettingsPage')
import { useAuth } from './lib/auth'
import { Logo, PageLoader, useMagnetic } from './components/ui'

function Protected() {
  const { user, guest, loading } = useAuth(); const { t } = useTranslation()
  if (loading) return <><span className="sr-only">{t('loading')}</span><PageLoader /></>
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
  useMagnetic()
  return <MotionConfig reducedMotion="user"><Suspense fallback={<PageLoader />}><Routes>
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
  </Routes></Suspense></MotionConfig>
}
