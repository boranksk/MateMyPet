-- 004_modes_premium.sql
-- Urgent Match Mode columns, Adoption Listings, Lost Pets

-- ── Urgent Match Mode ──────────────────────────────────────────────────────────

ALTER TABLE public.pets
  ADD COLUMN IF NOT EXISTS is_urgent BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS urgent_activated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS urgent_expires_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_pets_is_urgent ON public.pets (is_urgent) WHERE is_urgent = TRUE;

-- Auto-expire urgent mode: set is_urgent = false when urgent_expires_at passes
-- (Best handled via a scheduled Supabase edge function or pg_cron)
-- For now urgent pets are filtered client-side or via the query below.

-- ── Adoption Listings ──────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.adoption_listings (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  pet_name        TEXT NOT NULL,
  species         TEXT NOT NULL,
  breed           TEXT,
  age_estimate    TEXT,
  gender          TEXT,
  size            TEXT,
  photos          TEXT[] NOT NULL DEFAULT '{}',
  description     TEXT NOT NULL,
  city            TEXT NOT NULL,
  lat             DOUBLE PRECISION,
  lng             DOUBLE PRECISION,
  is_from_shelter BOOLEAN NOT NULL DEFAULT FALSE,
  shelter_name    TEXT,
  status          TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'adopted', 'closed')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.adoption_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active adoption listings" ON public.adoption_listings
  FOR SELECT USING (status = 'active' OR user_id = auth.uid());

CREATE POLICY "Authenticated users can create adoption listings" ON public.adoption_listings
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Owners can update their listings" ON public.adoption_listings
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Owners can delete their listings" ON public.adoption_listings
  FOR DELETE USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_adoption_listings_status ON public.adoption_listings (status);
CREATE INDEX IF NOT EXISTS idx_adoption_listings_species ON public.adoption_listings (species);
CREATE INDEX IF NOT EXISTS idx_adoption_listings_created_at ON public.adoption_listings (created_at DESC);

-- ── Lost Pets ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.lost_pets (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  pet_id            UUID REFERENCES public.pets(id) ON DELETE SET NULL,
  pet_name          TEXT NOT NULL,
  species           TEXT NOT NULL,
  breed             TEXT,
  description       TEXT NOT NULL,
  photos            TEXT[] NOT NULL DEFAULT '{}',
  last_seen_lat     DOUBLE PRECISION,
  last_seen_lng     DOUBLE PRECISION,
  last_seen_date    TIMESTAMPTZ NOT NULL,
  last_seen_address TEXT NOT NULL,
  contact_phone     TEXT NOT NULL,
  reward_amount     INTEGER,
  status            TEXT NOT NULL DEFAULT 'lost' CHECK (status IN ('lost', 'found', 'closed')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.lost_pets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active lost pet listings" ON public.lost_pets
  FOR SELECT USING (status = 'lost' OR user_id = auth.uid());

CREATE POLICY "Authenticated users can create lost pet listings" ON public.lost_pets
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Owners can update their lost pet listings" ON public.lost_pets
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Owners can delete their lost pet listings" ON public.lost_pets
  FOR DELETE USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_lost_pets_status ON public.lost_pets (status);
CREATE INDEX IF NOT EXISTS idx_lost_pets_created_at ON public.lost_pets (created_at DESC);
