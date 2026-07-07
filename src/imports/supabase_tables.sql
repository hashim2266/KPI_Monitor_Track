-- ═══════════════════════════════════════════════════════
-- KPI Analytical Dashboard — Supabase Table Setup SQL
-- Run this in: Supabase Dashboard → SQL Editor → Run
-- ═══════════════════════════════════════════════════════

-- 1. ACCESS REQUESTS — user registration & approval
-- ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.access_requests (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  section     TEXT NOT NULL,
  reason      TEXT,
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  password    TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Allow anyone to insert (submit access request)
ALTER TABLE public.access_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit request"
  ON public.access_requests FOR INSERT
  WITH CHECK (true);
CREATE POLICY "Anyone can read requests"
  ON public.access_requests FOR SELECT
  USING (true);
CREATE POLICY "Anyone can update requests"
  ON public.access_requests FOR UPDATE
  USING (true);


-- 2. MEETING REPORTS — uploaded PDF records
-- ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.meeting_reports (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  section_id  TEXT NOT NULL,
  uploader    TEXT NOT NULL,
  date        TEXT NOT NULL,
  size        TEXT,
  file_url    TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.meeting_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read reports"
  ON public.meeting_reports FOR SELECT USING (true);
CREATE POLICY "Anyone can insert reports"
  ON public.meeting_reports FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update reports"
  ON public.meeting_reports FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete reports"
  ON public.meeting_reports FOR DELETE USING (true);


-- 3. TASKS — pencapaian kemaskini by staff
-- ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.tasks (
  id          INTEGER PRIMARY KEY,
  section_id  TEXT NOT NULL,
  pencapaian  NUMERIC DEFAULT 0,
  updated_by  TEXT,
  updated_at  TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read tasks"
  ON public.tasks FOR SELECT USING (true);
CREATE POLICY "Anyone can upsert tasks"
  ON public.tasks FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update tasks"
  ON public.tasks FOR UPDATE USING (true);


-- 4. SECTIONS — section metadata (optional, for reference)
-- ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.sections (
  id        TEXT PRIMARY KEY,
  name      TEXT NOT NULL,
  full_name TEXT NOT NULL
);

ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read sections"
  ON public.sections FOR SELECT USING (true);
CREATE POLICY "Anyone can insert sections"
  ON public.sections FOR INSERT WITH CHECK (true);

-- Insert section data
INSERT INTO public.sections (id, name, full_name) VALUES
  ('s1', 'Seksyen 1', 'Pengurusan & Kewangan'),
  ('s2', 'Seksyen 2', 'Kualiti, Majlis & Protokol'),
  ('s3', 'Seksyen 3', 'Pengurusan Aset Awam'),
  ('s4', 'Seksyen 4', 'Librari')
ON CONFLICT (id) DO NOTHING;


-- ═══════════════════════════════════════════════════════
-- DONE! All tables created with RLS policies.
-- ═══════════════════════════════════════════════════════
