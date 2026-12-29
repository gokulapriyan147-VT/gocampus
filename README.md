# GoCampus

**Everything Students Need. One Smart Platform.**
AI Assistant: **GoSan AI** — *Your Intelligence. Your Academic Companion.*

Created & Developed by **Gokula Priyan**
© 2026 GoCampus. All Rights Reserved. Created by Gokula Priyan.

A premium, multilingual (English, Tamil, Hindi, Telugu, Kannada) student platform for college
students across India: dashboard, Notes Hub, Question Bank, GoSan AI, Exam Planner, Coding Hub,
Internship & Hackathon Hub, CGPA Calculator, Campus Updates, Mini Projects, Study Timer, Settings.

Stack: React + Vite + TypeScript + Tailwind CSS + Framer Motion + React Router + Lucide + Recharts,
i18next, Supabase (Auth/Postgres/Storage/RLS), Google Gemini via a secure serverless endpoint.

## Run locally

```bash
npm install
cp .env.example .env   # fill in your Supabase values (see below)
npm run dev
```

Without any configuration the app still runs: you can explore a clearly-labelled **guest preview**
with sample data. Auth and GoSan AI show honest configuration notices — GoCampus never uses fake
authentication or simulated AI answers.

## 1. Create the Supabase project (your account)

1. Go to https://supabase.com → **New project** (free tier is fine).
2. Open **SQL Editor**, paste the entire contents of `supabase/schema.sql`, and click **Run**.
   This creates all 8 tables (`profiles`, `notes`, `question_papers`, `study_tasks`,
   `exam_schedule`, `bookmarks`, `chat_history`, `campus_announcements`), enables Row Level
   Security with own-data policies, creates the `notes` / `question-papers` / `avatars` storage
   buckets with policies, and adds the signup trigger that auto-creates a profile row.
   (If bucket creation via SQL is blocked on your plan, create those three buckets manually in
   **Storage** as public buckets, then re-run just the storage-policy section.)
3. In **Project Settings → API**, copy the **Project URL** and **anon public** key.
4. For Google login: **Authentication → Providers → Google** → enable it and paste a Google OAuth
   client ID/secret from Google Cloud Console. Add your site URL under
   **Authentication → URL Configuration** (Site URL + redirect URLs, e.g. `http://localhost:5173`
   and your Vercel domain). Email/password works without this step.

## 2. Environment variables

Local `.env` (frontend only — the anon key is safe to expose because RLS is enabled):

```
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_PUBLIC_KEY
```

Server-only (for GoSan AI) — **never** prefix with `VITE_`, never commit a real value:

```
GEMINI_API_KEY=YOUR_GOOGLE_GEMINI_API_KEY
```

Get a Gemini key from https://aistudio.google.com/apikey. It is read only by `api/gosan.ts`
(server-side) and is never present in frontend code.

## 3. Deploy to Vercel (your account)

1. Push this folder to a GitHub repo, then in Vercel: **Add New → Project → Import** the repo.
   Framework preset: **Vite** (build `npm run build`, output `dist`). `vercel.json` already
   handles SPA routing while keeping `/api/gosan` as a serverless function.
2. In **Settings → Environment Variables** add all three:
   `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `GEMINI_API_KEY` (server-only).
3. Deploy, then add the Vercel domain to Supabase **Authentication → URL Configuration**.
4. Optional: set `GEMINI_MODEL` to override the default `gemini-3.8-flash` model.

Note: `npm run dev` (Vite) does not run `api/gosan.ts`; use `vercel dev` locally, or test GoSan AI
on the deployed site. Without the key/endpoint, GoSan shows a clear configuration message.

## Honest limitations

- **Sample data:** notes, question papers, internships/hackathons, campus updates, mini projects,
  coding challenges and the weekly chart ship with clearly-labelled **sample** content. Real
  listings/resources appear once you add rows/uploads in Supabase (or connect a verified listings
  source). Sample downloads are generated `.txt` placeholders, not real PDFs.
- **Translations:** all core UI strings (navigation, dashboard, forms, settings, modules, auth,
  timer, calculator) are translated into Tamil, Hindi, Telugu and Kannada in `src/locales/*.json`
  (130 keys each). Sample content titles/descriptions remain in English. Translations were written
  carefully but should be reviewed by native speakers before a public launch.
- **Google OAuth** needs the Supabase provider configuration in step 1.4; the button is wired but
  will error until then.
- **Sync scope:** exams/tasks also write to Supabase when signed in; bookmarks, coding progress,
  timer stats and GoSan chat history currently persist in `localStorage` (tables exist in the
  schema for future sync). Language preference saves to `localStorage` and to
  `profiles.preferred_language` when signed in.
- **CGPA percentage** uses the common `(CGPA − 0.75) × 10` conversion — verify against your
  university's official formula.
- **PDF preview** area is a placeholder until real PDFs are uploaded to Supabase Storage.

## Project structure

```
api/gosan.ts            Secure Gemini serverless endpoint (key server-side only)
supabase/schema.sql     Tables, RLS policies, storage buckets, signup trigger
src/locales/*.json      en / ta / hi / te / kn translations
src/lib/supabase.ts     Supabase client from env vars
src/lib/auth.tsx        Auth context (real Supabase Auth + labelled guest preview)
src/pages/Landing.tsx   Landing page
src/pages/Auth.tsx      Login / Signup / Forgot password
src/pages/Dashboard.tsx Sidebar shell + Overview
src/pages/GoSan.tsx     GoSan AI chat interface
src/pages/Modules.tsx   Notes, Questions, Exams, Coding, Internships, CGPA, Campus, Projects, Timer, Settings
src/data.ts             Clearly-labelled sample content
```
