import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Bot, Send, Plus, Copy, RotateCcw, Check, Sparkles } from 'lucide-react'
import { useLocal, ConfigNotice } from '../components/ui'
import { LANGUAGES } from '../i18n'

interface Msg { role: 'user' | 'assistant'; content: string }
interface Chat { id: string; title: string; messages: Msg[] }
const PROMPTS = ['Explain a difficult topic', 'Summarise my notes', 'Generate exam questions', 'Help me learn programming', 'Create a study timetable', 'Explain this PDF']

function renderMd(text: string) {
  const parts = text.split(/```(\w*)\n?([\s\S]*?)```/g)
  const out: any[] = []
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) out.push(<div key={'t' + i} className="whitespace-pre-wrap leading-relaxed">{parts[i].split('\n').map((line, j) => {
      const bold = line.split(/\*\*(.+?)\*\*/g)
      return <p key={j} className={line.startsWith('#') ? 'font-display font-bold text-base mt-2' : line.trim().startsWith('- ') || line.trim().startsWith('* ') ? 'pl-4' : ''}>
        {bold.map((b, k) => k % 2 ? <strong key={k}>{b}</strong> : <span key={k}>{b.replace(/^#{1,3}\s/, '')}</span>)}</p>
    })}</div>)
    if (parts[i + 2] !== undefined && parts[i + 1] !== undefined && i + 2 < parts.length && parts[i + 2] !== '')
      out.push(<pre key={'c' + i} className="my-2 rounded-xl bg-black/70 p-4 text-[13px] text-cyan-200"><code>{parts[i + 2]}</code></pre>)
  }
  return out
}

export default function GoSan() {
  const { t, i18n } = useTranslation()
  const [chats, setChats] = useLocal<Chat[]>('gocampus-gosan-chats', [])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [input, setInput] = useState(''); const [busy, setBusy] = useState(false)
  const [lang, setLang] = useState(i18n.language); const [error, setError] = useState(''); const [copied, setCopied] = useState(-1)
  const bottom = useRef<HTMLDivElement>(null)
  const active = chats.find(c => c.id === activeId) ?? null
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }) }, [active?.messages.length, busy])

  async function send(text: string, base?: Msg[]) {
    const prompt = text.trim(); if (!prompt || busy) return
    setError(''); setInput('')
    const history = base ?? active?.messages ?? []
    const messages: Msg[] = [...history, { role: 'user', content: prompt }]
    let id = activeId
    if (!id || base) { id = base && activeId ? activeId : Date.now().toString() }
    const chat: Chat = { id, title: messages[0].content.slice(0, 42), messages }
    setChats(prev => [chat, ...prev.filter(c => c.id !== id)]); setActiveId(id); setBusy(true)
    try {
      const res = await fetch('/api/gosan', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, language: lang }) })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || `GoSan endpoint returned ${res.status}.`)
      const done: Chat = { ...chat, messages: [...messages, { role: 'assistant', content: data.reply }] }
      setChats(prev => [done, ...prev.filter(c => c.id !== id)])
    } catch (e: any) {
      setError(e.message?.includes('GEMINI') || e.message?.includes('not configured') || e.message?.includes('404')
        ? 'GoSan AI is not configured yet. Add GEMINI_API_KEY as a server-side environment variable in Vercel (never in frontend code) and redeploy. No simulated AI answer is shown.'
        : `Could not reach GoSan AI: ${e.message}`)
    } finally { setBusy(false) }
  }
  const regenerate = () => { if (!active) return; const msgs = [...active.messages]
    while (msgs.length && msgs[msgs.length - 1].role === 'assistant') msgs.pop()
    const last = msgs.pop(); if (last) send(last.content, msgs) }

  return <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
    <aside className="card h-fit p-3">
      <button onClick={() => { setActiveId(null); setError('') }} className="btn-primary w-full"><Plus size={16} />{t('newChat')}</button>
      <div className="mt-3 space-y-1">
        {chats.length === 0 && <p className="muted px-2 py-3 text-sm">No chats yet. Your history is saved on this device.</p>}
        {chats.map(c => <button key={c.id} onClick={() => setActiveId(c.id)}
          className={`w-full truncate rounded-xl px-3 py-2 text-left text-sm ${c.id === activeId ? 'bg-electric/15 font-semibold' : 'muted hover:bg-electric/10'}`}>{c.title}</button>)}
      </div>
    </aside>
    <section className="card flex min-h-[70vh] flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3"><span className="grad grid h-10 w-10 place-items-center rounded-2xl text-white shadow-glow"><Bot size={20} /></span>
          <div><p className="font-display font-extrabold">GoSan AI</p><p className="muted text-xs">{t('gosanTagline')}</p></div></div>
        <label className="flex items-center gap-2 text-sm"><span className="muted hidden sm:inline">{t('responseLanguage')}</span>
          <select className="input !w-auto !py-1.5 text-sm" value={lang} onChange={e => setLang(e.target.value)}>
            {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}</select></label>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
        {!active && <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-xl pt-8 text-center">
          <span className="grad mx-auto grid h-16 w-16 place-items-center rounded-3xl text-white shadow-glow"><Sparkles size={28} /></span>
          <h2 className="mt-5 font-display text-3xl font-extrabold">{t('gosanHello')}</h2>
          <p className="muted mt-2">{t('gosanSub')}</p>
          <p className="muted mt-6 text-xs font-bold uppercase tracking-widest">{t('suggested')}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {PROMPTS.map(p => <button key={p} onClick={() => send(p)} className="btn-ghost text-sm">{p}</button>)}
          </div></motion.div>}
        {active?.messages.map((m, i) => <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
          <div className={`max-w-[85%] rounded-3xl px-4.5 px-5 py-3.5 text-[15px] ${m.role === 'user' ? 'grad text-white' : 'glass'}`}>
            {m.role === 'assistant' ? renderMd(m.content) : <p className="whitespace-pre-wrap">{m.content}</p>}
            {m.role === 'assistant' && <div className="mt-2.5 flex gap-2">
              <button onClick={() => { navigator.clipboard.writeText(m.content); setCopied(i) }} className="muted flex items-center gap-1 text-xs font-semibold hover:text-electric">
                {copied === i ? <Check size={13} /> : <Copy size={13} />}{t('copy')}</button>
              {i === active.messages.length - 1 && <button onClick={regenerate} className="muted flex items-center gap-1 text-xs font-semibold hover:text-electric"><RotateCcw size={13} />{t('regenerate')}</button>}
            </div>}
          </div></motion.div>)}
        {busy && <div className="glass w-fit rounded-3xl px-5 py-3.5"><span className="typing"><span /><span /><span /></span>
          <span className="muted ml-2 text-sm">{t('typing')}</span></div>}
        {error && <ConfigNotice extra={error} />}
        <div ref={bottom} />
      </div>
      <form onSubmit={e => { e.preventDefault(); send(input) }} className="flex gap-2 border-t p-4" style={{ borderColor: 'var(--border)' }}>
        <input className="input !rounded-full !px-5" value={input} onChange={e => setInput(e.target.value)} placeholder={t('askPlaceholder')} aria-label={t('askPlaceholder')} />
        <button disabled={busy || !input.trim()} className="btn-primary shrink-0 !px-4 disabled:opacity-50" aria-label={t('send')}><Send size={18} /></button>
      </form>
    </section>
  </div>
}
