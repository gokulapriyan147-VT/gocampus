import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabaseConfigured = Boolean(url && anon && !url.includes('YOUR_') && !anon.includes('YOUR_'))
export const supabase: SupabaseClient | null = supabaseConfigured ? createClient(url!, anon!) : null

export interface Profile {
  id: string; full_name: string | null; email: string | null; college: string | null
  department: string | null; year_of_study: string | null; preferred_language: string | null; avatar_url: string | null
}
