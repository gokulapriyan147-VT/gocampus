import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff } from 'lucide-react'
import { Logo, LanguageSelector, ConfigNotice } from '../components/ui'
import { supabase, supabaseConfigured } from '../lib/supabase'
import { LANGUAGES, setLanguage } from '../i18n'
import { useAuth } from '../lib/auth'

function Shell({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return <div className="relative grid min-h-screen place-items-center overflow-hidden px-4 py-10">
    <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[640px] -translate-x-1/2 rounded-full bg-violet2/25 blur-[120px]" />
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="card relative w-full max-w-md p-7 shadow-soft sm:p-9">
      <div className="flex items-center justify-between"><Logo /><LanguageSelector /></div>
      <h1 className="mt-7 font-display text-2xl font-extrabold">{title}</h1><p className="muted mt-1 text-sm">{sub}</p>
      <div className="mt-6 space-y-4">{children}</div>
    </motion.div></div>
}
function Field({ label, ...p }: any) { return <label className="block"><span className="mb-1.5 block text-sm font-semibold">{label}</span><input className="input" {...p} /></label> }
function PasswordField({ label, value, onChange }: any) {
  const [show, setShow] = useState(false)
  return <label className="block"><span className="mb-1.5 block text-sm font-semibold">{label}</span>
    <span className="relative block"><input className="input pr-11" type={show ? 'text' : 'password'} value={value} onChange={onChange} required minLength={6} autoComplete="current-password" />
    <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="muted absolute right-3 top-1/2 -translate-y-1/2">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>
}
function GuestButton() {
  const { t } = useTranslation(); const { setGuest } = useAuth(); const nav = useNavigate()
  if (supabaseConfigured) return null
  return <button onClick={() => { setGuest(true); nav('/app') }} className="btn-ghost w-full">{t('guestPreview')}</button>
}
async function google() {
  if (!supabase) return
  await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + '/app' } })
}

export function Login() {
  const { t } = useTranslation(); const nav = useNavigate()
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [remember, setRemember] = useState(true)
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => { e.preventDefault(); if (!supabase) return; setBusy(true); setErr('')
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
    setBusy(false); if (error) setErr(error.message); else { if (!remember) sessionStorage.setItem('gocampus-session-only', '1'); nav('/app') } }
  return <Shell title={t('login')} sub={t('tagline')}>
    {!supabaseConfigured && <ConfigNotice extra="Supabase is not configured yet (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY missing), so real login is unavailable. GoCampus never uses fake authentication. See README.md to connect Supabase." />}
    <form onSubmit={submit} className="space-y-4">
      <Field label={t('email')} type="email" required value={email} onChange={(e: any) => setEmail(e.target.value)} placeholder="you@college.edu" />
      <PasswordField label={t('password')} value={pw} onChange={(e: any) => setPw(e.target.value)} />
      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="accent-violet2" />{t('rememberMe')}</label>
        <Link to="/forgot-password" className="font-semibold text-electric">{t('forgotPassword')}</Link></div>
      {err && <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-500">{err}</p>}
      <button disabled={!supabaseConfigured || busy} className="btn-primary w-full !py-3 disabled:opacity-50">{busy ? t('loading') : t('login')}</button>
    </form>
    <button onClick={google} disabled={!supabaseConfigured} className="btn-ghost w-full disabled:opacity-50"><span className="font-grotesk font-bold text-electric">G</span> Continue with Google</button>
    <GuestButton />
    <p className="muted text-center text-sm">New to GoCampus? <Link to="/signup" className="font-bold text-electric">{t('createAccount')}</Link></p>
  </Shell>
}

export function Signup() {
  const { t, i18n } = useTranslation(); const nav = useNavigate()
  const [f, setF] = useState({ name: '', email: '', pw: '', pw2: '', college: '', dept: '', year: '1', lang: i18n.language, terms: false })
  const [err, setErr] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  const set = (k: string, v: any) => setF({ ...f, [k]: v })
  const submit = async (e: FormEvent) => { e.preventDefault(); setErr('')
    if (f.pw !== f.pw2) return setErr('Passwords do not match.')
    if (f.pw.length < 6) return setErr('Password must be at least 6 characters.')
    if (!f.terms) return setErr('Please accept the Terms and Conditions.')
    if (!supabase) return
    setBusy(true)
    const { data, error } = await supabase.auth.signUp({ email: f.email, password: f.pw,
      options: { data: { full_name: f.name, college: f.college, department: f.dept, year_of_study: f.year, preferred_language: f.lang } } })
    if (error) { setBusy(false); return setErr(error.message) }
    if (data.user) await supabase.from('profiles').upsert({ id: data.user.id, full_name: f.name, email: f.email, college: f.college, department: f.dept, year_of_study: f.year, preferred_language: f.lang })
    setBusy(false); setLanguage(f.lang)
    if (data.session) nav('/app'); else setMsg('Account created. Please check your email to confirm your account, then log in.') }
  return <Shell title={t('createAccount')} sub={t('tagline')}>
    {!supabaseConfigured && <ConfigNotice extra="Supabase is not configured yet, so real signup is unavailable. GoCampus never creates fake accounts. See README.md to connect Supabase." />}
    <form onSubmit={submit} className="space-y-4">
      <Field label={t('fullName')} required value={f.name} onChange={(e: any) => set('name', e.target.value)} />
      <Field label={t('email')} type="email" required value={f.email} onChange={(e: any) => set('email', e.target.value)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <PasswordField label={t('password')} value={f.pw} onChange={(e: any) => set('pw', e.target.value)} />
        <PasswordField label={t('confirmPassword')} value={f.pw2} onChange={(e: any) => set('pw2', e.target.value)} /></div>
      <Field label={t('college')} required value={f.college} onChange={(e: any) => set('college', e.target.value)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('department')} required value={f.dept} onChange={(e: any) => set('dept', e.target.value)} placeholder="ECE / CSE…" />
        <label className="block"><span className="mb-1.5 block text-sm font-semibold">{t('year')}</span>
          <select className="input" value={f.year} onChange={e => set('year', e.target.value)}>{[1,2,3,4].map(y => <option key={y} value={y}>{y}</option>)}</select></label></div>
      <label className="block"><span className="mb-1.5 block text-sm font-semibold">{t('language')}</span>
        <select className="input" value={f.lang} onChange={e => set('lang', e.target.value)}>{LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}</select></label>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={f.terms} onChange={e => set('terms', e.target.checked)} className="mt-0.5 accent-violet2" />{t('terms')}</label>
      {err && <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-500">{err}</p>}
      {msg && <p className="rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-500">{msg}</p>}
      <button disabled={!supabaseConfigured || busy} className="btn-primary w-full !py-3 disabled:opacity-50">{busy ? t('loading') : t('createAccount')}</button>
    </form>
    <GuestButton />
    <p className="muted text-center text-sm">Already have an account? <Link to="/login" className="font-bold text-electric">{t('login')}</Link></p>
  </Shell>
}

export function Forgot() {
  const { t } = useTranslation(); const [email, setEmail] = useState(''); const [msg, setMsg] = useState(''); const [err, setErr] = useState('')
  const submit = async (e: FormEvent) => { e.preventDefault(); if (!supabase) return
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/login' })
    error ? setErr(error.message) : setMsg('Reset link sent. Please check your email inbox.') }
  return <Shell title={t('forgotPassword').replace('?', '')} sub="We will email you a secure reset link.">
    {!supabaseConfigured && <ConfigNotice />}
    <form onSubmit={submit} className="space-y-4">
      <Field label={t('email')} type="email" required value={email} onChange={(e: any) => setEmail(e.target.value)} />
      {err && <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-500">{err}</p>}
      {msg && <p className="rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-500">{msg}</p>}
      <button disabled={!supabaseConfigured} className="btn-primary w-full !py-3 disabled:opacity-50">{t('sendReset')}</button>
    </form>
    <p className="text-center text-sm"><Link to="/login" className="font-bold text-electric">← {t('login')}</Link></p>
  </Shell>
}
