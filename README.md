<<<<<<< HEAD
# Jal Swasthya (SIH25001)

A community health monitoring and early warning system for water-borne diseases in rural India, built with Next.js (App Router), Tailwind CSS, Recharts, React-Leaflet, and Supabase Postgres.

## Setup & Deployment (4 Steps)

1. **Create a Supabase Project**
   - Go to [supabase.com](https://supabase.com), sign in, and create a new project.
   - Open **Project Settings → API** and copy your **Project URL** and **anon public key**.

2. **Run `supabase/schema.sql`**
   - In your Supabase dashboard, open **SQL Editor → New Query**.
   - Paste the contents of [`supabase/schema.sql`](./supabase/schema.sql) and click **Run** to create all 9 tables (`patients`, `symptoms`, `community_reports`, `water_tests`, `water_sources`, `outbreak_alerts`, `followups`, `asha_workers`, `emergency_contacts`), enable demo RLS policies, and insert seed data.

3. **Add Environment Variables**
   - Copy `.env.example` to `.env.local` for local development:
     ```bash
     NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
     ```
   - Run locally with `npm install` and `npm run dev`.

4. **Deploy to Vercel**
   - Push this repository to GitHub and import it in [vercel.com](https://vercel.com).
   - Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel Environment Variables and click **Deploy**.

## Future Scope

- Role-based authentication & login (ASHA workers, PHC doctors, district health officers) and tightened production RLS policies
- Automated SMS / WhatsApp alerts for outbreak escalation
- IoT water-quality sensor ingestion (automated pH / turbidity / chlorine telemetry)
- ML-based outbreak forecasting models
- Offline-first field sync (PWA / IndexedDB) for low-connectivity rural areas
=======

>>>>>>> 6fefe514309bac9d45165354aeb2fd322e3be579
