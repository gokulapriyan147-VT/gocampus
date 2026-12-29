// GoSan AI — secure serverless endpoint (Vercel). The Gemini key lives ONLY here,
// read from the server-side GEMINI_API_KEY environment variable. Never expose it to the frontend.
const LANG_NAMES: Record<string, string> = {
  en: 'English', ta: 'Tamil (தமிழ்)', hi: 'Hindi (हिन्दी)', te: 'Telugu (తెలుగు)', kn: 'Kannada (ಕನ್ನಡ)',
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return res.status(503).json({
      error: 'GoSan AI is not configured: GEMINI_API_KEY is missing on the server. Add it in Vercel → Settings → Environment Variables (server-side only) and redeploy.',
    })
  }
  try {
    const { messages, language } = req.body ?? {}
    if (!Array.isArray(messages) || messages.length === 0) return res.status(400).json({ error: 'messages array is required' })
    const langName = LANG_NAMES[language] ?? 'English'
    const system = `You are GoSan AI, the academic companion inside GoCampus ("Your Intelligence. Your Academic Companion."). ` +
      `Help college students in India with doubt solving, topic explanations, note/PDF summarisation, exam preparation, MCQ generation, programming help, project guidance and study planning. ` +
      `Always respond in ${langName} (keep code and technical terms in English where natural). Use clear markdown with headings, bullet points and fenced code blocks. Be accurate, encouraging and concise.`
    const contents = messages.slice(-20).map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content ?? '').slice(0, 8000) }],
    }))
    const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash'
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents }),
    })
    const data: any = await r.json().catch(() => ({}))
    if (!r.ok) return res.status(502).json({ error: data?.error?.message || 'Gemini API request failed.' })
    const reply = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') ?? ''
    if (!reply) return res.status(502).json({ error: 'Gemini returned an empty response.' })
    return res.status(200).json({ reply })
  } catch (e: any) {
    return res.status(500).json({ error: e?.message || 'Unexpected server error.' })
  }
}
