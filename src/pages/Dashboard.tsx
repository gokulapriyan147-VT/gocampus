import { useState, Suspense } from 'react'
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { LayoutDashboard, BookOpen, FileQuestion, Bot, CalendarClock, Code2, Briefcase, Calculator, Megaphone, FolderKanban, Timer, Settings, Menu, X, ChevronsLeft, LogOut, ArrowRight } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Logo, LanguageSelector, SampleBadge, useLocal, PageLoader } from '../components/ui'
import { useAuth } from '../lib/auth'
import { SAMPLE_NOTES, SAMPLE_INTERNSHIPS, WEEKLY } from '../data'
import { PageHead, type Exam } from './Modules'

export const NAV = [
  { to: '/app', key: 'overview', icon: LayoutDashboard, end: true },
  { to: '/app/notes', key: 'notes', icon: BookOpen },
  { to: '/app/questions', key: 'questions', icon: FileQuestion },
  { to: '/app/gosan', key: 'gosan', icon: Bot },
  { to: '/app/exams', key: 'examPlanner', icon: CalendarClock },
  { to: '/app/coding', key: 'coding', icon: Code2 },
  { to: '/app/internships', key: 'internships', icon: Briefcase },
  { to: '/app/cgpa', key: 'cgpa', icon: Calculator },
  { to: '/app/campus', key: 'campus', icon: Megaphone },
  { to: '/app/projects', key: 'projects', icon: FolderKanban },
  { to: '/app/timer', key: 'timer', icon: Timer },
  { to: '/app/settings', key: 'settings', icon: Settings },
]

export function DashboardShell() {
  const { t } = useTranslation(); const { user, profile, guest, signOut } = useAuth(); const nav = useNavigate()
  const { pathname } = useLocation()
  const [collapsed, setCollapsed] = useState(false); const [mobile, setMobile] = useState(false)
  const name = profile?.full_name || user?.email?.split('@')[0] || 'Guest'
  const Sidebar = <div className="flex h-full flex-col p-3">
    <div className="flex items-center justify-between px-1 py-1">{!collapsed && <Logo />}
      <button onClick={() => { setCollapsed(!collapsed); setMobile(false) }} aria-label="Toggle sidebar" className="btn-ghost !p-2"><ChevronsLeft size={16} className={collapsed ? 'rotate-180 transition' : 'transition'} /></button></div>
    <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">
      {NAV.map(n => <NavLink key={n.to} to={n.to} end={n.end} onClick={() => setMobile(false)} title={t(n.key)}
        className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition ${isActive ? 'grad text-white shadow-glow' : 'muted hover:bg-electric/10 hover:text-electric'} ${collapsed ? 'justify-center !px-2' : ''}`}>
        <n.icon size={18} className="shrink-0" />{!collapsed && t(n.key)}</NavLink>)}
    </nav>
    <div className={`glass mt-3 rounded-2xl p-3 ${collapsed ? 'text-center' : ''}`}>
      <div className="flex items-center gap-2.5"><span className="grad grid h-9 w-9 shrink-0 place-items-center rounded-full font-display font-bold text-white">{name[0]?.toUpperCase()}</span>
        {!collapsed && <div className="min-w-0"><p className="truncate text-sm font-bold">{name}</p>
          <p className="muted truncate text-xs">{guest ? 'Guest preview · sample data' : profile?.college || user?.email}</p></div>}</div>
      <button onClick={async () => { await signOut(); nav('/') }} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-red-500/15 py-2 text-sm font-semibold text-red-500">
        <LogOut size={15} />{!collapsed && t('logout')}</button>
    </div></div>
  return <div className="relative min-h-screen">
    <div className="pointer-events-none fixed -top-40 right-0 h-96 w-96 rounded-full bg-violet2/15 blur-[130px]" />
    <aside className={`glass fixed inset-y-0 left-0 z-40 hidden transition-all lg:block ${collapsed ? 'w-[76px]' : 'w-64'}`}>{Sidebar}</aside>
    {mobile && <div className="fixed inset-0 z-50 bg-black/60 lg:hidden" onClick={() => setMobile(false)}>
      <aside className="glass h-full w-64" style={{ background: 'var(--surface2)' }} onClick={e => e.stopPropagation()}>{Sidebar}</aside></div>}
    <div className={`relative transition-all ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-64'}`}>
      <header className="glass sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3"><button className="btn-ghost !p-2 lg:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Menu size={18} /></button>
          <span className="lg:hidden"><Logo /></span>
          <p className="muted hidden text-sm font-medium lg:block">{t('tagline')}</p></div>
        <LanguageSelector />
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6"><Suspense fallback={<PageLoader />}><motion.div key={pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}><Outlet /></motion.div></Suspense></main>
      <footer className="muted px-6 pb-28 text-center text-xs lg:pb-8">{t('rights')} · {t('createdBy')}</footer>
    </div>
    <nav className="glass fixed inset-x-0 bottom-0 z-40 flex pb-[env(safe-area-inset-bottom)] lg:hidden">
      {NAV.filter(n => ['overview', 'notes', 'gosan', 'examPlanner'].includes(n.key)).map(n => <NavLink key={n.to} to={n.to} end={n.end}
        className={({ isActive }) => `flex min-w-0 flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${isActive ? 'text-electric' : 'muted'}`}><n.icon size={20} /><span className="max-w-full truncate px-1">{t(n.key)}</span></NavLink>)}
      <button onClick={() => setMobile(true)} aria-label="Open menu" className="muted grid flex-1 place-items-center"><Menu size={22} /></button>
    </nav></div>
}

export function Overview() {
  const { t } = useTranslation(); const { user, profile, guest } = useAuth(); const loc = useLocation()
  const [exams] = useLocal<Exam[]>('gocampus-exams', [])
  const [tasks] = useLocal<{ done: boolean }[]>('gocampus-tasks', [])
  const [recent] = useLocal<string[]>('gocampus-recent-notes', [])
  const name = profile?.full_name || user?.email?.split('@')[0] || 'Student'
  const progress = tasks.length ? Math.round(tasks.filter(x => x.done).length / tasks.length * 100) : 0
  const upcoming = exams.filter(e => new Date(e.date) >= new Date(new Date().toDateString())).slice(0, 3)
  void loc
  return <div>
    <PageHead title={`${t('welcome')}, ${name} 👋`} sub={guest ? 'Guest preview — exploring with clearly-labelled sample data. Connect Supabase to sign in for real.' : profile?.college ? `${profile.college}${profile.department ? ' · ' + profile.department : ''}` : t('tagline')} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[[t('studyProgress'), progress + '%'], [t('upcomingExams'), String(upcoming.length)], [t('notes'), String(SAMPLE_NOTES.length) + ' sample'], ['GoSan AI', '5 languages']].map(([l, v], i) =>
        <motion.div key={l} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .07 }} className="card p-5">
          <p className="muted text-xs font-bold uppercase tracking-widest">{l}</p><p className="grad-text mt-1.5 font-grotesk text-3xl font-bold">{v}</p></motion.div>)}
    </div>
    <div className="mt-4 grid gap-4 lg:grid-cols-3">
      <section className="card p-5 lg:col-span-2">
        <div className="flex items-center justify-between"><h2 className="font-display font-bold">{t('weeklyProductivity')}</h2><SampleBadge /></div>
        <div className="mt-4 h-56"><ResponsiveContainer width="100%" height="100%">
          <BarChart data={WEEKLY}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.25)" />
            <XAxis dataKey="day" tick={{ fill: '#94A3B8', fontSize: 12 }} /><YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} unit="h" />
            <Tooltip contentStyle={{ background: '#0B1020', border: '1px solid rgba(255,255,255,.15)', borderRadius: 12, color: '#F8FAFC' }} />
            <Bar dataKey="hours" radius={[8, 8, 0, 0]} fill="#8B5CF6" /></BarChart></ResponsiveContainer></div>
        <p className="muted text-xs">Sample chart data — your real study hours will appear as you use the Study Timer.</p>
      </section>
      <section className="card p-5"><h2 className="font-display font-bold">{t('upcomingExams')}</h2>
        <div className="mt-3 space-y-2.5">{upcoming.length === 0 && <p className="muted text-sm">No exams added yet.</p>}
          {upcoming.map(e => <div key={e.id} className="glass rounded-2xl p-3"><p className="text-sm font-semibold">{e.name}</p><p className="muted text-xs">{e.date}</p></div>)}</div>
        <Link to="/app/exams" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-electric">{t('examPlanner')}<ArrowRight size={15} /></Link>
        <h2 className="mt-6 font-display font-bold">{t('recentNotes')}</h2>
        <div className="mt-2 space-y-1.5">{(recent.length ? recent.map(id => SAMPLE_NOTES.find(n => n.id === id)).filter(Boolean) : SAMPLE_NOTES.slice(0, 2)).map((n: any) =>
          <Link key={n.id} to="/app/notes" className="muted block truncate text-sm hover:text-electric">• {n.title}</Link>)}</div>
      </section>
    </div>
    <section className="mt-4"><h2 className="mb-3 font-display text-lg font-bold">{t('quickAccess')}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">{NAV.slice(1, 7).map(n =>
        <Link key={n.to} to={n.to} className="card group p-4 text-center transition hover:-translate-y-1 hover:shadow-glow">
          <span className="grad mx-auto grid h-11 w-11 place-items-center rounded-2xl text-white transition group-hover:scale-110"><n.icon size={20} /></span>
          <p className="mt-2.5 text-sm font-semibold">{t(n.key)}</p></Link>)}</div></section>
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <section className="card p-5"><div className="flex items-center justify-between"><h2 className="font-display font-bold">{t('latestInternships')}</h2><SampleBadge /></div>
        {SAMPLE_INTERNSHIPS.filter(i => i.type === 'Internship').map(i => <Link key={i.id} to="/app/internships" className="glass mt-3 block rounded-2xl p-3.5">
          <p className="text-sm font-semibold">{i.title}</p><p className="muted text-xs">{i.company} · {t('deadline')} {i.deadline}</p></Link>)}</section>
      <section className="card p-5"><div className="flex items-center justify-between"><h2 className="font-display font-bold">{t('latestHackathons')}</h2><SampleBadge /></div>
        {SAMPLE_INTERNSHIPS.filter(i => i.type === 'Hackathon').map(i => <Link key={i.id} to="/app/internships" className="glass mt-3 block rounded-2xl p-3.5">
          <p className="text-sm font-semibold">{i.title}</p><p className="muted text-xs">{i.company} · {t('deadline')} {i.deadline}</p></Link>)}
        <h2 className="mt-5 font-display font-bold">{t('recommended')}</h2>
        <Link to="/app/gosan" className="muted mt-1.5 block text-sm hover:text-electric">• Ask GoSan AI to create a study timetable for your next exam →</Link>
        <Link to="/app/coding" className="muted mt-1 block text-sm hover:text-electric">• Continue your coding practice in the Coding Hub →</Link>
      </section>
    </div>
  </div>
}
