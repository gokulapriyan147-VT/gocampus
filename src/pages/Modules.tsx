import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Search, Bookmark, Download, Eye, Upload, Plus, Trash2, Play, Pause, RotateCcw, Briefcase, MapPin, CalendarDays, Sun, Moon, Bell, Shield, LogOut, CheckCircle2 } from 'lucide-react'
import { SampleBadge, ConfigNotice, Modal, useLocal } from '../components/ui'
import { SAMPLE_NOTES, SAMPLE_PAPERS, SAMPLE_INTERNSHIPS, SAMPLE_UPDATES, SAMPLE_PROJECTS, CODING, downloadSample } from '../data'
import { supabase, supabaseConfigured } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { LANGUAGES, setLanguage } from '../i18n'

export function PageHead({ title, sub }: { title: string; sub?: string }) {
  return <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
    <h1 className="font-display text-3xl font-extrabold tracking-tight">{title}</h1>{sub && <p className="muted mt-1">{sub}</p>}</motion.div>
}
const uniq = (a: string[]) => ['All', ...Array.from(new Set(a))]
function Filters({ q, setQ, selects }: any) {
  const { t } = useTranslation()
  return <div className="mb-5 flex flex-wrap gap-2.5">
    <label className="relative min-w-[200px] flex-1"><Search size={16} className="muted absolute left-3.5 top-1/2 -translate-y-1/2" />
      <input className="input !pl-10" placeholder={t('search')} value={q} onChange={e => setQ(e.target.value)} /></label>
    {selects.map((s: any) => <select key={s.label} className="input !w-auto" value={s.value} onChange={e => s.set(e.target.value)} aria-label={s.label}>
      {s.options.map((o: string) => <option key={o} value={o}>{o === 'All' ? `${s.label}: ${t('all')}` : o}</option>)}</select>)}
  </div>
}

/* ---------------- Notes Hub ---------------- */
export function Notes() {
  const { t } = useTranslation(); const { user } = useAuth()
  const [q, setQ] = useState(''); const [sub, setSub] = useState('All'); const [dept, setDept] = useState('All'); const [sem, setSem] = useState('All')
  const [bookmarks, setBookmarks] = useLocal<string[]>('gocampus-bookmarks', [])
  const [recent, setRecent] = useLocal<string[]>('gocampus-recent-notes', [])
  const [preview, setPreview] = useState<any>(null); const [msg, setMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const list = SAMPLE_NOTES.filter(n => (sub === 'All' || n.subject === sub) && (dept === 'All' || n.department === dept) && (sem === 'All' || n.semester === sem) &&
    (n.title + n.subject).toLowerCase().includes(q.toLowerCase()))
  const open = (n: any) => { setPreview(n); setRecent(prev => [n.id, ...prev.filter(x => x !== n.id)].slice(0, 5)) }
  const upload = async (file?: File) => {
    if (!file) return
    if (!supabase || !user) { setMsg('Upload needs Supabase Storage + a signed-in account. Configure Supabase (README.md), sign in, then upload PDFs to the "notes" bucket.'); return }
    const path = `${user.id}/${Date.now()}-${file.name}`
    const { error } = await supabase.storage.from('notes').upload(path, file)
    if (error) return setMsg(error.message)
    await supabase.from('notes').insert({ owner_id: user.id, title: file.name, storage_path: path, is_public: true })
    setMsg(`Uploaded "${file.name}" to Supabase Storage.`)
  }
  return <div><PageHead title={t('notes')} sub="Your digital academic library. Sample notes are labelled until real uploads are connected." />
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={e => upload(e.target.files?.[0])} />
      <button onClick={() => fileRef.current?.click()} className="btn-primary"><Upload size={16} />{t('upload')} PDF</button>
      {recent.length > 0 && <p className="muted text-sm">{t('recentNotes')}: {recent.map(id => SAMPLE_NOTES.find(n => n.id === id)?.subject).filter(Boolean).join(' · ')}</p>}
    </div>
    {msg && <div className="mb-5"><ConfigNotice extra={msg} /></div>}
    <Filters q={q} setQ={setQ} selects={[
      { label: t('subject'), value: sub, set: setSub, options: uniq(SAMPLE_NOTES.map(n => n.subject)) },
      { label: t('department'), value: dept, set: setDept, options: uniq(SAMPLE_NOTES.map(n => n.department)) },
      { label: t('semester'), value: sem, set: setSem, options: uniq(SAMPLE_NOTES.map(n => n.semester)) }]} />
    {list.length === 0 && <p className="muted card p-8 text-center">{t('noResults')}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map(n => <motion.article key={n.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
      <div className="flex items-start justify-between gap-2"><SampleBadge />
        <button aria-label={t('bookmark')} onClick={() => setBookmarks(p => p.includes(n.id) ? p.filter(x => x !== n.id) : [...p, n.id])}
          className={bookmarks.includes(n.id) ? 'text-amber-500' : 'muted'}><Bookmark size={19} fill={bookmarks.includes(n.id) ? 'currentColor' : 'none'} /></button></div>
      <h3 className="mt-3 font-display font-bold leading-snug">{n.title}</h3><p className="muted mt-1.5 text-sm">{n.desc}</p>
      <p className="muted mt-3 text-xs font-semibold">{n.subject} · {n.department} · {t('semester')} {n.semester} · {n.pages} pages</p>
      <div className="mt-4 flex gap-2"><button onClick={() => open(n)} className="btn-ghost flex-1 !py-2 text-sm"><Eye size={15} />{t('preview')}</button>
        <button onClick={() => downloadSample(n.title, n.desc)} className="btn-primary flex-1 !py-2 text-sm"><Download size={15} />{t('download')}</button></div>
    </motion.article>)}</div>
    <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.title ?? ''}>
      {preview && <div><SampleBadge /><p className="muted mt-3">{preview.desc}</p>
        <div className="glass mt-4 grid h-44 place-items-center rounded-2xl text-center"><p className="muted px-6 text-sm">PDF preview area — real PDFs preview here once uploaded to Supabase Storage.</p></div>
        <button onClick={() => downloadSample(preview.title, preview.desc)} className="btn-primary mt-4 w-full"><Download size={16} />{t('download')}</button></div>}
    </Modal></div>
}

/* ---------------- Question Bank ---------------- */
export function Questions() {
  const { t } = useTranslation(); const [q, setQ] = useState(''); const [sem, setSem] = useState('All'); const [sub, setSub] = useState('All'); const [dept, setDept] = useState('All')
  const [preview, setPreview] = useState<any>(null)
  const list = SAMPLE_PAPERS.filter(p => (sem === 'All' || p.semester === sem) && (sub === 'All' || p.subject === sub) && (dept === 'All' || p.department === dept) && p.title.toLowerCase().includes(q.toLowerCase()))
  return <div><PageHead title={t('questions')} sub="Previous-year question papers. All papers below are labelled samples." />
    <Filters q={q} setQ={setQ} selects={[
      { label: t('semester'), value: sem, set: setSem, options: uniq(SAMPLE_PAPERS.map(p => p.semester)) },
      { label: t('subject'), value: sub, set: setSub, options: uniq(SAMPLE_PAPERS.map(p => p.subject)) },
      { label: t('department'), value: dept, set: setDept, options: uniq(SAMPLE_PAPERS.map(p => p.department)) }]} />
    {list.length === 0 && <p className="muted card p-8 text-center">{t('noResults')}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map(p => <article key={p.id} className="card p-5">
      <SampleBadge /><h3 className="mt-3 font-display font-bold leading-snug">{p.title}</h3>
      <p className="muted mt-2 text-xs font-semibold">{p.subject} · {p.department} · {t('semester')} {p.semester} · {p.year}</p>
      <div className="mt-4 flex gap-2"><button onClick={() => setPreview(p)} className="btn-ghost flex-1 !py-2 text-sm"><Eye size={15} />{t('preview')}</button>
        <button onClick={() => downloadSample(p.title, 'Sample question paper placeholder.')} className="btn-primary flex-1 !py-2 text-sm"><Download size={15} />{t('download')}</button></div>
    </article>)}</div>
    <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.title ?? ''}>
      <SampleBadge /><div className="glass mt-4 grid h-44 place-items-center rounded-2xl"><p className="muted px-6 text-center text-sm">PDF preview area — connect the question-papers Supabase bucket for real papers.</p></div>
    </Modal></div>
}

/* ---------------- Exam Planner ---------------- */
export interface Exam { id: string; name: string; date: string }
export function ExamPlanner() {
  const { t } = useTranslation(); const { user } = useAuth()
  const [exams, setExams] = useLocal<Exam[]>('gocampus-exams', [])
  const [tasks, setTasks] = useLocal<{ id: string; text: string; done: boolean }[]>('gocampus-tasks', [])
  const [name, setName] = useState(''); const [date, setDate] = useState(''); const [task, setTask] = useState('')
  const addExam = async () => { if (!name || !date) return; const e = { id: Date.now().toString(), name, date }; setExams(p => [...p, e].sort((a, b) => a.date.localeCompare(b.date))); setName(''); setDate('')
    if (supabase && user) await supabase.from('exam_schedule').insert({ owner_id: user.id, subject: e.name, exam_date: e.date }) }
  const addTask = async () => { if (!task.trim()) return; const tk = { id: Date.now().toString(), text: task.trim(), done: false }; setTasks(p => [tk, ...p]); setTask('')
    if (supabase && user) await supabase.from('study_tasks').insert({ owner_id: user.id, title: tk.text }) }
  const donePct = tasks.length ? Math.round(tasks.filter(x => x.done).length / tasks.length * 100) : 0
  const days = (d: string) => Math.ceil((new Date(d + 'T00:00').getTime() - new Date(new Date().toDateString()).getTime()) / 86400000)
  return <div><PageHead title={t('examPlanner')} sub="Add your exams and daily study tasks. Saved on this device, and to Supabase when signed in." />
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="card p-5"><h2 className="font-display font-bold">{t('upcomingExams')}</h2>
        <div className="mt-4 flex flex-wrap gap-2"><input className="input flex-1" placeholder={t('examName')} value={name} onChange={e => setName(e.target.value)} />
          <input className="input !w-auto" type="date" value={date} onChange={e => setDate(e.target.value)} aria-label={t('examDate')} />
          <button onClick={addExam} className="btn-primary"><Plus size={16} />{t('addExam')}</button></div>
        <div className="mt-4 space-y-2.5">{exams.length === 0 && <p className="muted text-sm">No exams added yet — add your first examination above.</p>}
          {exams.map(e => <div key={e.id} className="glass flex items-center justify-between gap-3 rounded-2xl p-3.5">
            <div><p className="font-semibold">{e.name}</p><p className="muted text-xs">{e.date}</p></div>
            <div className="flex items-center gap-3"><span className={`rounded-full px-3 py-1 text-xs font-bold ${days(e.date) < 0 ? 'bg-red-500/15 text-red-500' : 'bg-cyan2/15 text-cyan2'}`}>{days(e.date) < 0 ? 'Done' : `${days(e.date)} ${t('daysLeft')}`}</span>
            <button aria-label={t('delete')} onClick={() => setExams(p => p.filter(x => x.id !== e.id))} className="muted hover:text-red-500"><Trash2 size={16} /></button></div></div>)}</div>
      </section>
      <section className="card p-5"><div className="flex items-center justify-between"><h2 className="font-display font-bold">{t('dailyTasks')}</h2>
        <span className="grad-text font-grotesk font-bold">{donePct}%</span></div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-black/20"><motion.div className="grad h-full rounded-full" animate={{ width: donePct + '%' }} /></div>
        <p className="muted mt-1.5 text-xs">{t('progress')}</p>
        <form onSubmit={e => { e.preventDefault(); addTask() }} className="mt-4 flex gap-2">
          <input className="input flex-1" placeholder={t('taskPlaceholder')} value={task} onChange={e => setTask(e.target.value)} />
          <button className="btn-primary"><Plus size={16} />{t('addTask')}</button></form>
        <div className="mt-4 space-y-2">{tasks.map(tk => <label key={tk.id} className="glass flex cursor-pointer items-center gap-3 rounded-2xl p-3">
          <input type="checkbox" checked={tk.done} onChange={() => setTasks(p => p.map(x => x.id === tk.id ? { ...x, done: !x.done } : x))} className="h-4 w-4 accent-violet2" />
          <span className={`flex-1 text-sm ${tk.done ? 'muted line-through' : ''}`}>{tk.text}</span>
          <button aria-label={t('delete')} onClick={e => { e.preventDefault(); setTasks(p => p.filter(x => x.id !== tk.id)) }} className="muted hover:text-red-500"><Trash2 size={15} /></button></label>)}
          {tasks.length === 0 && <p className="muted text-sm">No tasks yet. Break your syllabus into daily tasks.</p>}</div>
      </section>
    </div></div>
}

/* ---------------- Coding Hub ---------------- */
export function Coding() {
  const { t } = useTranslation(); const [lang, setLang] = useState('Python'); const [level, setLevel] = useState('Beginner')
  const [done, setDone] = useLocal<string[]>('gocampus-coding-progress', [])
  const cur = CODING.find(c => c.lang === lang)!
  const pct = Math.round(done.length / (CODING.length * 3) * 100)
  return <div><PageHead title={t('coding')} sub="Learn by doing — tutorials, code examples, practice and challenges." />
    <div className="mb-5 flex flex-wrap gap-2">{CODING.map(c => <button key={c.lang} onClick={() => setLang(c.lang)}
      className={lang === c.lang ? 'btn-primary !py-2 text-sm' : 'btn-ghost !py-2 text-sm'}>{c.lang}</button>)}</div>
    <div className="card mb-4 flex flex-wrap items-center gap-4 p-4"><p className="font-display font-bold">{t('progress')}: <span className="grad-text">{pct}%</span></p>
      <div className="h-2.5 min-w-[140px] flex-1 overflow-hidden rounded-full bg-black/20"><motion.div className="grad h-full" animate={{ width: pct + '%' }} /></div>
      <div className="flex gap-2">{['Beginner', 'Intermediate', 'Advanced'].map(l => <button key={l} onClick={() => setLevel(l)}
        className={level === l ? 'btn-primary !px-3.5 !py-1.5 text-xs' : 'btn-ghost !px-3.5 !py-1.5 text-xs'}>{l}</button>)}</div></div>
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="card p-5"><h2 className="font-display font-bold">{cur.lang} · {level} {t('tutorials')}</h2>
        <div className="mt-4 space-y-2.5">{cur.topics.map((topic, i) => { const key = `${cur.lang}:${topic}`
          return <label key={topic} className="glass flex cursor-pointer items-center gap-3 rounded-2xl p-3.5">
            <input type="checkbox" checked={done.includes(key)} onChange={() => setDone(p => p.includes(key) ? p.filter(x => x !== key) : [...p, key])} className="h-4 w-4 accent-violet2" />
            <span className="flex-1 text-sm font-medium">{i + 1}. {topic}</span><span className="muted text-xs">{level}</span></label> })}</div>
        <h3 className="mt-6 font-display font-bold">{t('practice')}</h3><p className="muted mt-1.5 text-sm">{cur.practice}</p>
        <h3 className="mt-5 font-display font-bold">{t('challenges')}</h3><p className="muted mt-1.5 text-sm">Weekly challenge ({t('sample')}): solve 3 problems in {cur.lang} and tick off a topic above.</p></section>
      <section className="card overflow-hidden"><div className="flex items-center justify-between p-4 pb-0"><h2 className="font-display font-bold">Code example</h2><SampleBadge /></div>
        <pre className="m-4 rounded-2xl bg-black/75 p-5 text-sm leading-relaxed text-cyan-200"><code>{cur.code}</code></pre></section>
    </div></div>
}

/* ---------------- Internship Hub ---------------- */
export function Internships() {
  const { t } = useTranslation(); const [q, setQ] = useState(''); const [type, setType] = useState('All')
  const list = SAMPLE_INTERNSHIPS.filter(i => (type === 'All' || i.type === type) && (i.title + i.company).toLowerCase().includes(q.toLowerCase()))
  return <div><PageHead title={t('internships')} sub="Internships, hackathons and competitions. Every listing below is a clearly-labelled sample until a verified data source is connected." />
    <Filters q={q} setQ={setQ} selects={[{ label: 'Type', value: type, set: setType, options: uniq(SAMPLE_INTERNSHIPS.map(i => i.type)) }]} />
    {list.length === 0 && <p className="muted card p-8 text-center">{t('noResults')}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map(i => <article key={i.id} className="card p-5">
      <div className="flex items-center justify-between"><span className="rounded-full bg-electric/15 px-3 py-1 text-xs font-bold text-electric">{i.type}</span><SampleBadge /></div>
      <h3 className="mt-3 font-display font-bold leading-snug">{i.title}</h3>
      <div className="muted mt-3 space-y-1.5 text-sm">
        <p className="flex items-center gap-2"><Briefcase size={14} />{t('company')}: {i.company}</p>
        <p className="flex items-center gap-2"><MapPin size={14} />{i.location}</p>
        <p className="flex items-center gap-2"><CheckCircle2 size={14} />{t('eligibility')}: {i.eligibility}</p>
        <p className="flex items-center gap-2"><CalendarDays size={14} />{t('deadline')}: {i.deadline}</p></div>
      <button onClick={() => alert('This is a sample listing. Connect a verified listings source to enable real application links.')} className="btn-primary mt-4 w-full !py-2 text-sm">{t('apply')}</button>
    </article>)}</div></div>
}

/* ---------------- CGPA Calculator ---------------- */
export function Cgpa() {
  const { t } = useTranslation()
  const [rows, setRows] = useState([{ name: 'Subject 1', credits: 4, grade: 9 }, { name: 'Subject 2', credits: 3, grade: 8 }, { name: 'Subject 3', credits: 3, grade: 10 }])
  const [prevCgpa, setPrevCgpa] = useState(''); const [prevCredits, setPrevCredits] = useState('')
  const totalCredits = rows.reduce((s, r) => s + (Number(r.credits) || 0), 0)
  const sgpa = totalCredits ? rows.reduce((s, r) => s + (Number(r.credits) || 0) * (Number(r.grade) || 0), 0) / totalCredits : 0
  const pc = Number(prevCredits) || 0, pg = Number(prevCgpa) || 0
  const cgpa = pc + totalCredits ? (pg * pc + sgpa * totalCredits) / (pc + totalCredits) : sgpa
  const pct = Math.max(0, (cgpa - 0.75) * 10) // common Anna University-style conversion, labelled below
  const set = (i: number, k: string, v: any) => setRows(rows.map((r, j) => j === i ? { ...r, [k]: v } : r))
  return <div><PageHead title={t('cgpa')} sub="SGPA = Σ(credits × grade point) ÷ Σcredits. Add previous semesters for overall CGPA." />
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <section className="card p-5"><div className="space-y-2.5">
        <div className="muted grid grid-cols-[1fr_90px_110px_36px] gap-2 text-xs font-bold uppercase"><span>{t('subject')}</span><span>{t('credits')}</span><span>{t('gradePoint')}</span><span /></div>
        {rows.map((r, i) => <div key={i} className="grid grid-cols-[1fr_90px_110px_36px] gap-2">
          <input className="input" value={r.name} onChange={e => set(i, 'name', e.target.value)} aria-label={t('subject')} />
          <input className="input" type="number" min="0" step="0.5" value={r.credits} onChange={e => set(i, 'credits', e.target.value)} aria-label={t('credits')} />
          <input className="input" type="number" min="0" max="10" step="0.1" value={r.grade} onChange={e => set(i, 'grade', e.target.value)} aria-label={t('gradePoint')} />
          <button aria-label={t('delete')} onClick={() => setRows(rows.filter((_, j) => j !== i))} className="muted hover:text-red-500"><Trash2 size={17} /></button></div>)}
      </div>
      <button onClick={() => setRows([...rows, { name: `Subject ${rows.length + 1}`, credits: 3, grade: 8 }])} className="btn-ghost mt-4"><Plus size={16} />{t('addSubject')}</button>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <label className="block"><span className="mb-1.5 block text-sm font-semibold">Previous CGPA (optional)</span>
          <input className="input" type="number" min="0" max="10" step="0.01" value={prevCgpa} onChange={e => setPrevCgpa(e.target.value)} placeholder="e.g. 8.42" /></label>
        <label className="block"><span className="mb-1.5 block text-sm font-semibold">Previous total credits</span>
          <input className="input" type="number" min="0" value={prevCredits} onChange={e => setPrevCredits(e.target.value)} placeholder="e.g. 86" /></label>
      </div></section>
      <section className="space-y-4">{[[t('sgpa'), sgpa.toFixed(2)], [t('cgpaResult'), cgpa.toFixed(2)], [t('percentage'), pct.toFixed(1) + '%']].map(([l, v]) =>
        <motion.div key={l} layout className="card p-5 text-center"><p className="muted text-xs font-bold uppercase tracking-widest">{l}</p>
          <p className="grad-text mt-1 font-grotesk text-4xl font-bold">{v}</p></motion.div>)}
        <p className="muted text-xs">Percentage uses the common (CGPA − 0.75) × 10 conversion — check your university's official formula.</p></section>
    </div></div>
}

/* ---------------- Campus Updates ---------------- */
export function Campus() {
  const { t } = useTranslation(); const [cat, setCat] = useState('All')
  const cats = uniq(SAMPLE_UPDATES.map(u => u.category))
  const list = SAMPLE_UPDATES.filter(u => cat === 'All' || u.category === cat)
  return <div><PageHead title={t('campus')} sub="Announcements, events, workshops and academic notices. Samples labelled — real notices come from the campus_announcements table." />
    <div className="mb-5 flex flex-wrap gap-2">{cats.map(c => <button key={c} onClick={() => setCat(c)}
      className={cat === c ? 'btn-primary !py-2 text-sm' : 'btn-ghost !py-2 text-sm'}>{c === 'All' ? t('all') : c}</button>)}</div>
    <div className="grid gap-4 sm:grid-cols-2">{list.map(u => <article key={u.id} className="card p-5">
      <div className="flex items-center justify-between"><span className="rounded-full bg-violet2/15 px-3 py-1 text-xs font-bold text-violet2">{u.category}</span><SampleBadge /></div>
      <h3 className="mt-3 font-display font-bold">{u.title}</h3><p className="muted mt-1.5 text-sm">{u.body}</p>
      <p className="muted mt-3 text-xs font-semibold">{u.date}</p></article>)}</div></div>
}

/* ---------------- Mini Projects ---------------- */
export function Projects() {
  const { t } = useTranslation(); const [cat, setCat] = useState('All'); const [open, setOpen] = useState<any>(null)
  const cats = uniq(SAMPLE_PROJECTS.map(p => p.category))
  const list = SAMPLE_PROJECTS.filter(p => cat === 'All' || p.category === cat)
  return <div><PageHead title={t('projects')} sub="Project discovery library across AI, IoT, electronics, robotics and more. Sample projects labelled." />
    <div className="mb-5 flex flex-wrap gap-2">{cats.map(c => <button key={c} onClick={() => setCat(c)}
      className={cat === c ? 'btn-primary !py-2 text-sm' : 'btn-ghost !py-2 text-sm'}>{c === 'All' ? t('all') : c}</button>)}</div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map(p => <article key={p.id} className="card p-5">
      <div className="flex items-center justify-between"><span className="rounded-full bg-cyan2/15 px-3 py-1 text-xs font-bold text-cyan2">{p.category}</span><SampleBadge /></div>
      <h3 className="mt-3 font-display font-bold leading-snug">{p.title}</h3><p className="muted mt-1.5 text-sm">{p.desc}</p>
      <p className="muted mt-3 text-xs"><b>{t('difficulty')}:</b> {p.difficulty}</p>
      <button onClick={() => setOpen(p)} className="btn-ghost mt-4 w-full !py-2 text-sm">{t('preview')}</button></article>)}</div>
    <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title ?? ''}>
      {open && <div className="space-y-3 text-sm"><SampleBadge /><p className="muted">{open.desc}</p>
        <p><b>{t('techStack')}:</b> {open.stack}</p><p><b>{t('components')}:</b> {open.components}</p><p><b>{t('difficulty')}:</b> {open.difficulty}</p>
        <p className="muted">Full documentation can be attached here once real project entries are added.</p></div>}
    </Modal></div>
}

/* ---------------- Study Timer ---------------- */
export function TimerPage() {
  const { t } = useTranslation()
  const modes = [{ key: 'focus', label: t('focus'), mins: 25 }, { key: 'short', label: t('shortBreak'), mins: 5 }, { key: 'long', label: t('longBreak'), mins: 15 }]
  const [mode, setMode] = useState(modes[0]); const [left, setLeft] = useState(25 * 60); const [running, setRunning] = useState(false)
  const today = new Date().toDateString()
  const [stats, setStats] = useLocal<{ date: string; sessions: number; focusMins: number }>('gocampus-timer-stats', { date: today, sessions: 0, focusMins: 0 })
  const cur = stats.date === today ? stats : { date: today, sessions: 0, focusMins: 0 }
  useEffect(() => { if (!running) return; const id = setInterval(() => setLeft(s => {
    if (s <= 1) { setRunning(false)
      if (mode.key === 'focus') setStats({ date: today, sessions: cur.sessions + 1, focusMins: cur.focusMins + 25 })
      if ('Notification' in window && Notification.permission === 'granted') new Notification('GoCampus', { body: `${mode.label} complete!` })
      return 0 } return s - 1 }), 1000); return () => clearInterval(id) }, [running, mode])
  const pick = (m: any) => { setMode(m); setLeft(m.mins * 60); setRunning(false) }
  const pct = 1 - left / (mode.mins * 60); const R = 104, C = 2 * Math.PI * R
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0')
  return <div><PageHead title={t('timer')} sub="Pomodoro focus sessions with daily statistics, saved on this device." />
    <div className="card mx-auto max-w-xl p-7 text-center">
      <div className="flex flex-wrap justify-center gap-2">{modes.map(m => <button key={m.key} onClick={() => pick(m)}
        className={mode.key === m.key ? 'btn-primary !py-2 text-sm' : 'btn-ghost !py-2 text-sm'}>{m.label} · {m.mins}m</button>)}</div>
      <div className="relative mx-auto mt-7 h-64 w-64">
        <svg viewBox="0 0 240 240" className="h-full w-full -rotate-90">
          <circle cx="120" cy="120" r={R} fill="none" stroke="rgba(139,92,246,.18)" strokeWidth="13" />
          <circle cx="120" cy="120" r={R} fill="none" stroke="url(#tg)" strokeWidth="13" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
          <defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#4F7CFF" /><stop offset="55%" stopColor="#8B5CF6" /><stop offset="100%" stopColor="#22D3EE" /></linearGradient></defs>
        </svg>
        <div className="absolute inset-0 grid place-items-center"><div><p className="font-grotesk text-6xl font-bold">{mm}:{ss}</p>
          <p className="muted mt-1 font-semibold">{mode.label}</p></div></div></div>
      <div className="mt-6 flex justify-center gap-2.5">
        <button onClick={() => setRunning(!running)} className="btn-primary !px-7 !py-3">{running ? <><Pause size={17} />{t('pause')}</> : <><Play size={17} />{t('start')}</>}</button>
        <button onClick={() => pick(mode)} className="btn-ghost !py-3"><RotateCcw size={16} />{t('reset')}</button></div>
      <div className="mt-7 grid grid-cols-2 gap-3">
        <div className="glass rounded-2xl p-4"><p className="grad-text font-grotesk text-3xl font-bold">{cur.sessions}</p><p className="muted text-xs font-semibold">{t('sessions')} · {t('completed')}</p></div>
        <div className="glass rounded-2xl p-4"><p className="grad-text font-grotesk text-3xl font-bold">{cur.focusMins}m</p><p className="muted text-xs font-semibold">{t('todayFocus')}</p></div>
      </div></div></div>
}

/* ---------------- Settings ---------------- */
export function SettingsPage() {
  const { t, i18n } = useTranslation(); const { user, profile, guest, signOut, refreshProfile } = useAuth(); const nav = useNavigate()
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'))
  const [notif, setNotif] = useLocal('gocampus-notifications', { exams: true, campus: true, internships: false })
  const [form, setForm] = useState({ name: '', college: '', dept: '', year: '1' }); const [msg, setMsg] = useState(''); const [pw, setPw] = useState('')
  useEffect(() => { if (profile) setForm({ name: profile.full_name ?? '', college: profile.college ?? '', dept: profile.department ?? '', year: profile.year_of_study ?? '1' }) }, [profile])
  const toggleTheme = (d: boolean) => { setDark(d); document.documentElement.classList.toggle('dark', d); localStorage.setItem('gocampus-theme', d ? 'dark' : 'light') }
  const saveProfile = async () => { if (!supabase || !user) return setMsg('Profile editing needs a signed-in Supabase account.')
    const { error } = await supabase.from('profiles').update({ full_name: form.name, college: form.college, department: form.dept, year_of_study: form.year }).eq('id', user.id)
    setMsg(error ? error.message : 'Profile saved.'); await refreshProfile() }
  const changePw = async () => { if (!supabase || !user) return setMsg('Password change needs a signed-in Supabase account.')
    if (pw.length < 6) return setMsg('New password must be at least 6 characters.')
    const { error } = await supabase.auth.updateUser({ password: pw }); setMsg(error ? error.message : 'Password updated.'); setPw('') }
  const Toggle = ({ label, val, set }: any) => <button onClick={() => set(!val)} className="glass flex w-full items-center justify-between rounded-2xl p-3.5 text-sm font-medium">
    {label}<span className={`relative h-6 w-11 rounded-full transition ${val ? 'grad' : 'bg-black/25'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${val ? 'left-[22px]' : 'left-0.5'}`} /></span></button>
  return <div><PageHead title={t('settings')} />
    {guest && <div className="mb-5"><ConfigNotice extra="You are in guest preview with sample data — not signed in. Connect Supabase and log in for a real account, profile and synced data." /></div>}
    {msg && <p className="card mb-5 p-4 text-sm font-medium">{msg}</p>}
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="card p-5"><h2 className="font-display font-bold">{t('account')} · {t('editProfile')}</h2>
        <div className="mt-4 space-y-3">
          <p className="muted text-sm">{t('email')}: <b>{user?.email ?? (guest ? 'Guest preview' : '—')}</b></p>
          {[['name', t('fullName')], ['college', t('college')], ['dept', t('department')]].map(([k, l]) =>
            <label key={k} className="block"><span className="mb-1 block text-sm font-semibold">{l}</span>
              <input className="input" value={(form as any)[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} /></label>)}
          <label className="block"><span className="mb-1 block text-sm font-semibold">{t('year')}</span>
            <select className="input" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })}>{[1,2,3,4].map(y => <option key={y} value={y}>{y}</option>)}</select></label>
          <button onClick={saveProfile} className="btn-primary">{t('save')}</button>
          <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
            <label className="block"><span className="mb-1 block text-sm font-semibold">{t('changePassword')}</span>
              <input className="input" type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="New password" /></label>
            <button onClick={changePw} className="btn-ghost mt-3">{t('changePassword')}</button></div>
        </div></section>
      <div className="space-y-4">
        <section className="card p-5"><h2 className="font-display font-bold">{t('preferences')}</h2>
          <label className="mt-4 block"><span className="mb-1 block text-sm font-semibold">{t('language')}</span>
            <select className="input" value={i18n.language} onChange={e => setLanguage(e.target.value)}>
              {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}</select></label>
          <div className="mt-4"><p className="mb-2 text-sm font-semibold">{t('theme')}</p>
            <div className="flex gap-2"><button onClick={() => toggleTheme(true)} className={dark ? 'btn-primary flex-1' : 'btn-ghost flex-1'}><Moon size={16} />{t('dark')}</button>
              <button onClick={() => toggleTheme(false)} className={!dark ? 'btn-primary flex-1' : 'btn-ghost flex-1'}><Sun size={16} />{t('light')}</button></div></div>
          <p className="mb-2 mt-5 flex items-center gap-2 text-sm font-semibold"><Bell size={15} />{t('notifications')}</p>
          <div className="space-y-2">
            <Toggle label={t('upcomingExams')} val={notif.exams} set={(v: boolean) => setNotif({ ...notif, exams: v })} />
            <Toggle label={t('campus')} val={notif.campus} set={(v: boolean) => setNotif({ ...notif, campus: v })} />
            <Toggle label={t('internships')} val={notif.internships} set={(v: boolean) => setNotif({ ...notif, internships: v })} />
          </div></section>
        <section className="card p-5"><h2 className="flex items-center gap-2 font-display font-bold"><Shield size={17} />{t('privacy')}</h2>
          <p className="muted mt-2 text-sm">Your private data (tasks, exams, bookmarks, chats) is protected by Supabase Row Level Security — only your account can access it. Guest preview data stays only on this device.</p>
          <button onClick={async () => { await signOut(); nav('/') }} className="mt-4 inline-flex items-center gap-2 rounded-full bg-red-500/15 px-5 py-2.5 font-semibold text-red-500 transition hover:scale-[1.03]"><LogOut size={16} />{t('logout')}</button>
        </section>
      </div>
    </div></div>
}
export { supabaseConfigured }
