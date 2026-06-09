-- 002_ai_features.sql
-- AI features: personality type column on pets, puppy preview cache table

ALTER TABLE public.pets ADD COLUMN IF NOT EXISTS personality_type TEXT;

-- Puppy preview results cache (so we don't re-call Claude for the same pair)
CREATE TABLE IF NOT EXISTS public.puppy_previews (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pet1_id           UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  pet2_id           UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  description       TEXT NOT NULL,
  characteristics   TEXT[] NOT NULL DEFAULT '{}',
  possible_colors   TEXT[] NOT NULL DEFAULT '{}',
  estimated_size    TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (pet1_id, pet2_id)
);

-- RLS: users can read previews for pets they own
ALTER TABLE public.puppy_previews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read previews for their pets" ON public.puppy_previews
  FOR SELECT USING (
    pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
    OR pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
  );

CREATE POLICY "Users can insert previews for their pets" ON public.puppy_previews
  FOR INSERT WITH CHECK (
    pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
    OR pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
  );

CREATE INDEX IF NOT EXISTS idx_puppy_previews_pet1 ON public.puppy_previews (pet1_id);
CREATE INDEX IF NOT EXISTS idx_puppy_previews_pet2 ON public.puppy_previews (pet2_id);
