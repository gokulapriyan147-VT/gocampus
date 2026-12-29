import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'; import ta from './locales/ta.json'; import hi from './locales/hi.json'
import te from './locales/te.json'; import kn from './locales/kn.json'
import { supabase } from './lib/supabase'

export const LANGUAGES = [
  { code: 'en', label: 'English' }, { code: 'ta', label: 'தமிழ் (Tamil)' },
  { code: 'hi', label: 'हिन्दी (Hindi)' }, { code: 'te', label: 'తెలుగు (Telugu)' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
] as const

const saved = localStorage.getItem('gocampus-lang') || 'en'
i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ta: { translation: ta }, hi: { translation: hi }, te: { translation: te }, kn: { translation: kn } },
  lng: ['en','ta','hi','te','kn'].includes(saved) ? saved : 'en',
  fallbackLng: 'en', interpolation: { escapeValue: false },
})

export async function setLanguage(code: string) {
  await i18n.changeLanguage(code)
  localStorage.setItem('gocampus-lang', code)
  document.documentElement.lang = code
  if (supabase) {
    const { data } = await supabase.auth.getUser()
    if (data.user) await supabase.from('profiles').update({ preferred_language: code }).eq('id', data.user.id)
  }
}
export default i18n
