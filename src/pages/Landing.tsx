import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Sparkles, BookOpen, FileQuestion, CalendarClock, Code2, Briefcase, Calculator, Megaphone, FolderKanban, Timer, LayoutDashboard, Menu, X, ArrowRight, CheckCircle2, Github, Instagram, Linkedin, Mail, Bot } from 'lucide-react'
import { Logo, LanguageSelector, fadeUp } from '../components/ui'
import { useAuth } from '../lib/auth'
import { supabaseConfigured } from '../lib/supabase'

const FEATURES = [
  { icon: LayoutDashboard, key: 'overview', desc: 'Your day at a glance — progress, exams, recommendations.' },
  { icon: BookOpen, key: 'notes', desc: 'Upload, search, bookmark and preview subject notes.' },
  { icon: FileQuestion, key: 'questions', desc: 'Previous-year papers, filtered by semester & subject.' },
  { icon: Bot, key: 'gosan', desc: 'Your Intelligence. Your Academic Companion.' },
  { icon: CalendarClock, key: 'examPlanner', desc: 'Countdowns, daily tasks and preparation progress.' },
  { icon: Code2, key: 'coding', desc: 'C to JavaScript — tutorials, examples, challenges.' },
  { icon: Briefcase, key: 'internships', desc: 'Internships, hackathons and competitions in one feed.' },
  { icon: Calculator, key: 'cgpa', desc: 'Accurate SGPA, CGPA and percentage in seconds.' },
  { icon: Megaphone, key: 'campus', desc: 'Announcements, events, workshops and notices.' },
  { icon: FolderKanban, key: 'projects', desc: 'Mini-project ideas with stack & components.' },
  { icon: Timer, key: 'timer', desc: 'Pomodoro focus timer with daily statistics.' },
]

export default function Landing() {
  const { t } = useTranslation(); const [menu, setMenu] = useState(false)
  const { scrollY } = useScroll(); const lift = useTransform(scrollY, [0, 600], [0, -50])
  const { user, setGuest } = useAuth(); const nav = useNavigate()
  const explore = () => { if (user) nav('/app'); else if (!supabaseConfigured) { setGuest(true); nav('/app') } else nav('/login') }
  const links = [['#home', t('home')], ['#features', t('features')], ['#gosan', t('gosan')], ['#about', t('about')], ['#contact', t('contact')]] as const
  return <div className="relative overflow-x-clip">
    <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-electric/25 blur-[130px]" />
    <div className="pointer-events-none absolute right-[-160px] top-1/3 h-96 w-96 rounded-full bg-violet2/25 blur-[120px]" />
    <header className="glass sticky top-0 z-50">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Logo />
        <div className="hidden items-center gap-7 font-medium lg:flex">{links.map(([h, l]) => <a key={h} href={h} className="muted transition hover:text-electric">{l}</a>)}</div>
        <div className="flex items-center gap-2.5">
          <LanguageSelector />
          <Link to="/login" className="btn-ghost hidden !py-2 sm:inline-flex">{t('login')}</Link>
          <Link to="/signup" className="btn-primary hidden !py-2 sm:inline-flex">{t('getStarted')}</Link>
          <button className="btn-ghost !p-2 lg:hidden" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </nav>
      {menu && <div className="space-y-1 px-4 pb-4 lg:hidden">{links.map(([h, l]) => <a key={h} href={h} onClick={() => setMenu(false)} className="block rounded-xl px-3 py-2 font-medium hover:bg-electric/10">{l}</a>)}
        <div className="flex gap-2 pt-2"><Link to="/login" className="btn-ghost flex-1">{t('login')}</Link><Link to="/signup" className="btn-primary flex-1">{t('getStarted')}</Link></div></div>}
    </header>

    <main id="home" className="relative mx-auto max-w-7xl px-4 sm:px-6">
      <section className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }}>
          <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold"><Sparkles size={15} className="text-cyan2" />{t('tagline')}</span>
          <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">
            {[t('heroTitle').split('. ')[0] + '.', t('heroTitle').split('. ').slice(1).join('. ')].map((line, i) => <span key={i} className="block overflow-hidden pb-2">
              <motion.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: .7, delay: i * .12, ease: [.2, .8, .2, 1] }} className={`block ${i ? 'grad-text' : ''}`}>{line}</motion.span></span>)}
          </h1>
          <p className="muted mt-5 max-w-lg text-lg">{t('heroSub')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={explore} className="btn-primary !px-7 !py-3.5 text-base">{t('explore')}<ArrowRight size={18} /></button>
            <button onClick={() => { explore(); setTimeout(() => nav('/app/gosan'), 50) }} className="btn-ghost !px-7 !py-3.5 text-base"><Bot size={18} className="text-violet2" />{t('meetGosan')}</button>
          </div>
          {!supabaseConfigured && <p className="muted mt-4 text-sm">{t('guestPreview')}</p>}
          <div className="muted mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
            {['English · தமிழ் · हिन्दी · తెలుగు · ಕನ್ನಡ', 'GoSan AI', 'Notes · Exams · Coding'].map(s => <span key={s} className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-cyan2" />{s}</span>)}
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .8, delay: .15 }} >
          <motion.div style={{ y: lift }}><div className="card ring-anim float p-5 shadow-glow">
            <div className="mb-4 flex items-center justify-between"><p className="font-display font-bold">{t('overview')}</p><span className="grad rounded-full px-3 py-1 text-xs font-bold text-white">GoSan AI</span></div>
            <div className="grid grid-cols-3 gap-3">{[['86%', t('studyProgress')], ['12', t('notes')], ['5', t('upcomingExams')]].map(([v, l]) =>
              <div key={l} className="glass rounded-2xl p-3 text-center"><p className="font-grotesk text-2xl font-bold grad-text">{v}</p><p className="muted mt-1 line-clamp-2 text-[11px]">{l}</p></div>)}</div>
            <div className="mt-4 flex h-32 items-end gap-2">{[40, 65, 45, 80, 60, 95, 55].map((h, i) =>
              <motion.div key={i} initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ delay: .4 + i * .09, duration: .6 }} className="grad flex-1 rounded-t-xl opacity-90" />)}</div>
            <p className="muted mt-2 text-xs">{t('weeklyProductivity')} · {t('sample')}</p>
            <div className="glass mt-4 flex items-center gap-3 rounded-2xl p-3.5"><span className="grad grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white"><Bot size={18} /></span>
              <p className="text-sm"><b>GoSan:</b> <span className="muted">{t('gosanTagline')}</span></p></div>
          </div></motion.div>
        </motion.div>
      </section>

      <section id="features" className="scroll-mt-24 py-14">
        <motion.h2 {...fadeUp} className="text-center font-display text-3xl font-extrabold sm:text-4xl">{t('features')} <span className="grad-text">GoCampus</span></motion.h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {FEATURES.map((f, i) => <motion.button key={f.key} {...fadeUp} transition={{ duration: .5, delay: (i % 4) * .07 }} onClick={explore}
            className="card group p-5 text-left transition hover:-translate-y-1 hover:shadow-glow">
            <span className="grad grid h-11 w-11 place-items-center rounded-2xl text-white transition group-hover:scale-110"><f.icon size={20} /></span>
            <h3 className="mt-4 font-display font-bold">{t(f.key)}</h3><p className="muted mt-1 text-sm">{f.desc}</p></motion.button>)}
        </div>
      </section>

      <section id="gosan" className="scroll-mt-24 py-14">
        <motion.div {...fadeUp} className="card ring-anim overflow-hidden p-8 text-center sm:p-12">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-electric/15 via-violet2/15 to-cyan2/10" />
          <div className="relative"><span className="grad mx-auto grid h-16 w-16 place-items-center rounded-3xl text-white shadow-glow"><Bot size={30} /></span>
            <h2 className="mt-5 font-display text-3xl font-extrabold sm:text-4xl">GoSan AI</h2>
            <p className="grad-text mt-2 font-outfit text-lg font-semibold">{t('gosanTagline')}</p>
            <p className="muted mx-auto mt-3 max-w-xl">Academic doubt solving, topic explanations, PDF summarisation, MCQ generation, programming help, project guidance and study planning — in English, Tamil, Hindi, Telugu and Kannada.</p>
            <button onClick={() => { explore(); setTimeout(() => nav('/app/gosan'), 50) }} className="btn-primary mt-7 !px-7 !py-3">{t('meetGosan')}<ArrowRight size={17} /></button></div>
        </motion.div>
      </section>

      <section className="py-14">
        <motion.h2 {...fadeUp} className="text-center font-display text-3xl font-extrabold sm:text-4xl">{t('whyTitle')}</motion.h2>
        <div className="mx-auto mt-9 grid max-w-4xl gap-3 sm:grid-cols-2">
          {['Everything in one place.', 'AI-powered learning.', 'Multilingual experience.', 'Student-focused productivity.', 'Accessible learning resources.'].map((s, i) =>
            <motion.div key={s} {...fadeUp} transition={{ delay: i * .06 }} className={`card flex items-center gap-3 p-4 font-medium ${i === 4 ? 'sm:col-span-2 sm:mx-auto sm:w-1/2' : ''}`}>
              <CheckCircle2 className="shrink-0 text-cyan2" size={20} />{s}</motion.div>)}
        </div>
      </section>

      <section id="about" className="scroll-mt-24 py-14">
        <motion.div {...fadeUp} className="card mx-auto max-w-3xl p-8 text-center sm:p-10">
          <p className="muted text-sm font-bold uppercase tracking-[.2em]">{t('about')}</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold">GoCampus</h2>
          <p className="muted mt-3">An all-in-one digital ecosystem for college students across India — notes, question papers, exam planning, coding, internships, campus updates and GoSan AI, in five languages.</p>
          <div className="mx-auto mt-7 grid max-w-lg gap-3 text-left sm:grid-cols-3">
            {[[t('founder'), 'Gokula Priyan'], ['Brand', 'GoCampus'], ['AI Assistant', 'GoSan AI']].map(([k, v]) =>
              <div key={k} className="glass rounded-2xl p-3.5 text-center"><p className="muted text-[11px] font-bold uppercase tracking-wide">{k}</p><p className="mt-1 font-display font-bold">{v}</p></div>)}
          </div>
        </motion.div>
      </section>
    </main>

    <footer id="contact" className="glass relative mt-8 scroll-mt-24">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div><Logo /><p className="muted mt-3 text-sm">{t('tagline')}</p>
          <div className="mt-4 flex gap-2">{[Github, Instagram, Linkedin, Mail].map((I, i) => <a key={i} href="#contact" aria-label="Social link" className="btn-ghost !p-2.5"><I size={16} /></a>)}</div></div>
        <div><p className="font-display font-bold">{t('features')}</p><ul className="muted mt-3 space-y-2 text-sm">{['notes','questions','examPlanner','coding'].map(k => <li key={k}><button onClick={explore} className="hover:text-electric">{t(k)}</button></li>)}</ul></div>
        <div><p className="font-display font-bold">GoCampus</p><ul className="muted mt-3 space-y-2 text-sm">{links.map(([h, l]) => <li key={h}><a href={h} className="hover:text-electric">{l}</a></li>)}</ul></div>
        <div><p className="font-display font-bold">{t('contact')}</p><p className="muted mt-3 text-sm">GoCampus · India<br />For students, by a student.</p><div className="mt-4"><LanguageSelector /></div></div>
      </div>
      <div className="border-t px-4 py-5 text-center" style={{ borderColor: 'var(--border)' }}>
        <p className="font-outfit text-sm font-semibold">{t('createdBy')}</p>
        <p className="muted mt-1 text-xs">{t('rights')}</p>
      </div>
    </footer>
  </div>
}
