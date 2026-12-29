import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase, supabaseConfigured, type Profile } from './supabase'

interface AuthCtx { user: User | null; profile: Profile | null; loading: boolean; guest: boolean; setGuest: (v: boolean) => void; refreshProfile: () => Promise<void>; signOut: () => Promise<void> }
const Ctx = createContext<AuthCtx>({ user: null, profile: null, loading: true, guest: false, setGuest: () => {}, refreshProfile: async () => {}, signOut: async () => {} })
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [guest, setGuestState] = useState(sessionStorage.getItem('gocampus-guest') === '1' && !supabaseConfigured)
  const setGuest = (v: boolean) => { setGuestState(v); v ? sessionStorage.setItem('gocampus-guest', '1') : sessionStorage.removeItem('gocampus-guest') }

  const refreshProfile = async () => {
    if (!supabase) return
    const { data } = await supabase.auth.getUser()
    if (!data.user) { setProfile(null); return }
    const { data: p } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
    setProfile(p as Profile | null)
  }
  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.auth.getSession().then(async ({ data }) => { setUser(data.session?.user ?? null); await refreshProfile(); setLoading(false) })
    const { data: sub } = supabase.auth.onAuthStateChange(async (_e, session) => { setUser(session?.user ?? null); await refreshProfile(); setLoading(false) })
    return () => sub.subscription.unsubscribe()
  }, [])
  const signOut = async () => { if (supabase) await supabase.auth.signOut(); setGuest(false); setUser(null); setProfile(null) }
  return <Ctx.Provider value={{ user, profile, loading, guest, setGuest, refreshProfile, signOut }}>{children}</Ctx.Provider>
}
