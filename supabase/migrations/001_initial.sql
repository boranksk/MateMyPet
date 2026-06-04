-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────────────────────
-- TABLES
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.users (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email        TEXT NOT NULL UNIQUE,
  display_name TEXT,
  avatar_url   TEXT,
  city         TEXT,
  lat          DOUBLE PRECISION,
  lng          DOUBLE PRECISION,
  is_premium   BOOLEAN NOT NULL DEFAULT FALSE,
  premium_tier TEXT NOT NULL DEFAULT 'free' CHECK (premium_tier IN ('free', 'premium', 'breeder_pro')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pets (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id            UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name                TEXT NOT NULL,
  species             TEXT NOT NULL CHECK (species IN ('dog','cat','rabbit','bird','other')),
  breed               TEXT,
  dob                 DATE,
  gender              TEXT NOT NULL CHECK (gender IN ('male','female')),
  size                TEXT NOT NULL CHECK (size IN ('small','medium','large')),
  bio                 TEXT,
  personality_tags    TEXT[] NOT NULL DEFAULT '{}',
  is_vaccinated       BOOLEAN NOT NULL DEFAULT FALSE,
  is_neutered         BOOLEAN NOT NULL DEFAULT FALSE,
  vet_certificate_url TEXT,
  photos              TEXT[] NOT NULL DEFAULT '{}',
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  is_verified         BOOLEAN NOT NULL DEFAULT FALSE,
  boost_expires_at    TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.swipes (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  swiper_pet_id  UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  swiped_pet_id  UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  direction      TEXT NOT NULL CHECK (direction IN ('like','pass','superlike')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (swiper_pet_id, swiped_pet_id)
);

CREATE TABLE IF NOT EXISTS public.matches (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pet1_id         UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  pet2_id         UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_message_at TIMESTAMPTZ,
  UNIQUE (pet1_id, pet2_id)
);

CREATE TABLE IF NOT EXISTS public.messages (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id     UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  sender_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content      TEXT,
  image_url    TEXT,
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text','image','meetup')),
  meetup_data  JSONB,
  is_read      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.meetups (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id      UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  proposed_by   UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  scheduled_at  TIMESTAMPTZ NOT NULL,
  location_text TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined','done')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.daily_limits (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pet_id         UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  date           DATE NOT NULL,
  swipes_used    INT NOT NULL DEFAULT 0,
  superlikes_used INT NOT NULL DEFAULT 0,
  UNIQUE (pet_id, date)
);

-- ─────────────────────────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_pets_owner        ON public.pets(owner_id);
CREATE INDEX IF NOT EXISTS idx_swipes_swiper     ON public.swipes(swiper_pet_id);
CREATE INDEX IF NOT EXISTS idx_swipes_swiped     ON public.swipes(swiped_pet_id);
CREATE INDEX IF NOT EXISTS idx_matches_pet1      ON public.matches(pet1_id);
CREATE INDEX IF NOT EXISTS idx_matches_pet2      ON public.matches(pet2_id);
CREATE INDEX IF NOT EXISTS idx_messages_match    ON public.messages(match_id);
CREATE INDEX IF NOT EXISTS idx_messages_created  ON public.messages(created_at);
CREATE INDEX IF NOT EXISTS idx_daily_limits_pet  ON public.daily_limits(pet_id, date);

-- ─────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────────────────────────

ALTER TABLE public.users       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pets        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swipes      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meetups     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_limits ENABLE ROW LEVEL SECURITY;

-- USERS
CREATE POLICY "users_own" ON public.users
  FOR ALL USING (auth.uid() = id);

CREATE POLICY "users_read_others" ON public.users
  FOR SELECT USING (TRUE);

-- PETS
CREATE POLICY "pets_own_all" ON public.pets
  FOR ALL USING (owner_id = auth.uid());

CREATE POLICY "pets_read_active" ON public.pets
  FOR SELECT USING (is_active = TRUE);

-- SWIPES (owner reads/writes their pet's swipes)
CREATE POLICY "swipes_owner" ON public.swipes
  FOR ALL USING (
    swiper_pet_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
  );

-- MATCHES (visible if either pet belongs to the user)
CREATE POLICY "matches_visible" ON public.matches
  FOR SELECT USING (
    pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
    OR
    pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
  );

CREATE POLICY "matches_insert" ON public.matches
  FOR INSERT WITH CHECK (
    pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
  );

-- MESSAGES (only participants of the match)
CREATE POLICY "messages_visible" ON public.messages
  FOR SELECT USING (
    match_id IN (
      SELECT id FROM public.matches
      WHERE pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
    )
  );

CREATE POLICY "messages_insert" ON public.messages
  FOR INSERT WITH CHECK (sender_id = auth.uid());

CREATE POLICY "messages_update_read" ON public.messages
  FOR UPDATE USING (
    match_id IN (
      SELECT id FROM public.matches
      WHERE pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
    )
  );

-- MEETUPS
CREATE POLICY "meetups_visible" ON public.meetups
  FOR SELECT USING (
    match_id IN (
      SELECT id FROM public.matches
      WHERE pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
    )
  );

CREATE POLICY "meetups_insert" ON public.meetups
  FOR INSERT WITH CHECK (proposed_by = auth.uid());

CREATE POLICY "meetups_update" ON public.meetups
  FOR UPDATE USING (
    match_id IN (
      SELECT id FROM public.matches
      WHERE pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
    )
  );

-- DAILY LIMITS
CREATE POLICY "daily_limits_own" ON public.daily_limits
  FOR ALL USING (
    pet_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
  );

-- ─────────────────────────────────────────────────────────────
-- STORAGE BUCKETS (run via Supabase dashboard or CLI)
-- ─────────────────────────────────────────────────────────────
-- CREATE BUCKET pet-photos      (public: true)
-- CREATE BUCKET avatars         (public: true)
-- CREATE BUCKET chat-images     (public: true)
-- CREATE BUCKET vet-certificates (public: false)
