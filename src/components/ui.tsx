import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Globe, ChevronDown, GraduationCap, AlertTriangle, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { LANGUAGES, setLanguage } from '../i18n'

export function Logo() {
  return <Link to="/" className="flex items-center gap-2.5 font-display font-800">
    <span className="grad grid h-10 w-10 place-items-center rounded-2xl text-white shadow-glow"><GraduationCap size={22} /></span>
    <span className="font-display text-xl font-extrabold tracking-tight">Go<span className="grad-text">Campus</span></span>
  </Link>
}
export function LanguageSelector() {
  const { i18n } = useTranslation(); const [open, setOpen] = useState(false); const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }; document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h) }, [])
  const cur = LANGUAGES.find(l => l.code === i18n.language) ?? LANGUAGES[0]
  return <div className="relative" ref={ref}>
    <button onClick={() => setOpen(!open)} className="btn-ghost !px-3.5 !py-2 text-sm" aria-haspopup="listbox"><Globe size={16} />{cur.label.split(' ')[0]}<ChevronDown size={14} /></button>
    <AnimatePresence>{open && <motion.ul initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
      className="glass absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-2xl p-1.5 shadow-soft" role="listbox">
      {LANGUAGES.map(l => <li key={l.code}><button onClick={() => { setLanguage(l.code); setOpen(false) }}
        className={`w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-electric/15 ${l.code === i18n.language ? 'font-bold text-electric' : ''}`}>{l.label}</button></li>)}
    </motion.ul>}</AnimatePresence>
  </div>
}
export function SampleBadge() { const { t } = useTranslation(); return <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-500">{t('sample')}</span> }
export function ConfigNotice({ extra }: { extra?: string }) {
  const { t } = useTranslation()
  return <div className="flex gap-3 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm">
    <AlertTriangle className="shrink-0 text-amber-500" size={20} />
    <div><p className="font-bold">{t('configTitle')}</p><p className="muted mt-0.5">{extra ?? t('configBody')}</p></div>
  </div>
}
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return <AnimatePresence>{open && <motion.div className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
    <motion.div initial={{ scale: .94, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: .94, y: 16 }} onClick={e => e.stopPropagation()}
      className="card max-h-[85vh] w-full max-w-lg overflow-y-auto p-6 shadow-soft">
      <div className="mb-4 flex items-center justify-between"><h3 className="font-display text-lg font-bold">{title}</h3>
      <button onClick={onClose} aria-label="Close" className="btn-ghost !p-2"><X size={16} /></button></div>{children}
    </motion.div></motion.div>}</AnimatePresence>
}
export const fadeUp = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: .55 } }
export function useLocal<T>(key: string, init: T): [T, (v: T | ((p: T) => T)) => void] {
  const [val, setVal] = useState<T>(() => { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init } catch { return init } })
  const set = (v: T | ((p: T) => T)) => setVal(prev => { const next = typeof v === 'function' ? (v as any)(prev) : v; localStorage.setItem(key, JSON.stringify(next)); return next })
  return [val, set]
}

export function PageLoader() {
  return <div role="status" aria-label="Loading" className="mx-auto grid w-full max-w-7xl gap-4 p-6 sm:grid-cols-3">
    <div className="skeleton h-16 sm:col-span-3" />{[0, 1, 2].map(i => <div key={i} className="skeleton h-32" />)}<div className="skeleton h-64 sm:col-span-3" /></div>
}
export function useMagnetic() {
  useEffect(() => {
    if (!matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    let last: HTMLElement | null = null
    const move = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>('.btn-primary')
      if (last && last !== el) last.style.translate = ''
      if (el) { const r = el.getBoundingClientRect(); el.style.translate = `${(e.clientX - r.left - r.width / 2) * .12}px ${(e.clientY - r.top - r.height / 2) * .2}px` }
      last = el
    }
    document.addEventListener('pointermove', move)
    return () => document.removeEventListener('pointermove', move)
  }, [])
}
