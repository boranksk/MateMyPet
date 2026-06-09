-- 003_social_features.sql
-- Pet Stories, Success Stories, and Shareable Profile Cards support

-- ── Pet Stories ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.pet_stories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pet_id      UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  owner_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  media_url   TEXT NOT NULL,
  media_type  TEXT NOT NULL CHECK (media_type IN ('image', 'video')),
  caption     TEXT CHECK (char_length(caption) <= 200),
  is_permanent BOOLEAN NOT NULL DEFAULT FALSE,
  likes_count  INTEGER NOT NULL DEFAULT 0,
  views_count  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at  TIMESTAMPTZ
);

-- Auto-set expires_at for non-permanent stories
CREATE OR REPLACE FUNCTION set_story_expiry()
RETURNS TRIGGER AS $$
BEGIN
  IF NOT NEW.is_permanent AND NEW.expires_at IS NULL THEN
    NEW.expires_at := NEW.created_at + INTERVAL '24 hours';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER story_expiry_trigger
  BEFORE INSERT ON public.pet_stories
  FOR EACH ROW EXECUTE FUNCTION set_story_expiry();

ALTER TABLE public.pet_stories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active stories" ON public.pet_stories
  FOR SELECT USING (
    is_permanent = TRUE OR expires_at IS NULL OR expires_at > NOW()
  );

CREATE POLICY "Owners can create their own stories" ON public.pet_stories
  FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Owners can delete their own stories" ON public.pet_stories
  FOR DELETE USING (owner_id = auth.uid());

CREATE POLICY "System can update likes/views counts" ON public.pet_stories
  FOR UPDATE USING (TRUE);

CREATE INDEX IF NOT EXISTS idx_pet_stories_pet_id ON public.pet_stories (pet_id);
CREATE INDEX IF NOT EXISTS idx_pet_stories_owner_id ON public.pet_stories (owner_id);
CREATE INDEX IF NOT EXISTS idx_pet_stories_expires_at ON public.pet_stories (expires_at);
CREATE INDEX IF NOT EXISTS idx_pet_stories_created_at ON public.pet_stories (created_at DESC);

-- Story likes

CREATE TABLE IF NOT EXISTS public.story_likes (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  story_id   UUID NOT NULL REFERENCES public.pet_stories(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (story_id, user_id)
);

ALTER TABLE public.story_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view story likes" ON public.story_likes
  FOR SELECT USING (TRUE);

CREATE POLICY "Users can like stories" ON public.story_likes
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can unlike stories" ON public.story_likes
  FOR DELETE USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_story_likes_story_id ON public.story_likes (story_id);
CREATE INDEX IF NOT EXISTS idx_story_likes_user_id ON public.story_likes (user_id);

-- ── Success Stories ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.success_stories (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id     UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  created_by   UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  description  TEXT,
  photos       TEXT[] NOT NULL DEFAULT '{}',
  litter_count INTEGER NOT NULL DEFAULT 1,
  birth_date   DATE,
  is_approved  BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured  BOOLEAN NOT NULL DEFAULT FALSE,
  likes_count  INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.success_stories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved success stories" ON public.success_stories
  FOR SELECT USING (is_approved = TRUE OR created_by = auth.uid());

CREATE POLICY "Users can create success stories for their matches" ON public.success_stories
  FOR INSERT WITH CHECK (
    created_by = auth.uid() AND
    match_id IN (
      SELECT m.id FROM public.matches m
      JOIN public.pets p ON (p.id = m.pet1_id OR p.id = m.pet2_id)
      WHERE p.owner_id = auth.uid()
    )
  );

CREATE POLICY "Owners can delete their success stories" ON public.success_stories
  FOR DELETE USING (created_by = auth.uid());

CREATE POLICY "System can update likes count" ON public.success_stories
  FOR UPDATE USING (TRUE);

CREATE INDEX IF NOT EXISTS idx_success_stories_created_at ON public.success_stories (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_success_stories_featured ON public.success_stories (is_featured, is_approved);

-- Success story likes

CREATE TABLE IF NOT EXISTS public.success_story_likes (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  story_id   UUID NOT NULL REFERENCES public.success_stories(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (story_id, user_id)
);

ALTER TABLE public.success_story_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view success story likes" ON public.success_story_likes
  FOR SELECT USING (TRUE);

CREATE POLICY "Users can like success stories" ON public.success_story_likes
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can unlike success stories" ON public.success_story_likes
  FOR DELETE USING (user_id = auth.uid());

-- ── Helper RPC Functions ───────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION increment_story_likes(p_story_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.pet_stories SET likes_count = likes_count + 1 WHERE id = p_story_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION decrement_story_likes(p_story_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.pet_stories SET likes_count = GREATEST(0, likes_count - 1) WHERE id = p_story_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION increment_story_views(p_story_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.pet_stories SET views_count = views_count + 1 WHERE id = p_story_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION increment_success_story_likes(story_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.success_stories SET likes_count = likes_count + 1 WHERE id = story_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION decrement_success_story_likes(story_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.success_stories SET likes_count = GREATEST(0, likes_count - 1) WHERE id = story_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ── Storage Bucket (create via Supabase Dashboard or CLI) ─────────────────────
-- Run: supabase storage create pet-stories --public
-- Or create manually in Dashboard → Storage → New bucket: "pet-stories" (public)
-- And: supabase storage create success-story-photos --public
