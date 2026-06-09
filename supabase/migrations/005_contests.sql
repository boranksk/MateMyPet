-- 005_contests.sql
-- Cuteness Contests

CREATE TABLE IF NOT EXISTS public.contests (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title_tr         TEXT NOT NULL,
  title_en         TEXT NOT NULL,
  description_tr   TEXT NOT NULL DEFAULT '',
  description_en   TEXT NOT NULL DEFAULT '',
  theme_emoji      TEXT NOT NULL DEFAULT '🏆',
  submission_start TIMESTAMPTZ NOT NULL,
  submission_end   TIMESTAMPTZ NOT NULL,
  voting_start     TIMESTAMPTZ NOT NULL,
  voting_end       TIMESTAMPTZ NOT NULL,
  status           TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'submissions', 'voting', 'ended')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.contests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view contests" ON public.contests
  FOR SELECT USING (TRUE);

-- Only admins insert/update via service role key; no client INSERT policy

CREATE INDEX IF NOT EXISTS idx_contests_status ON public.contests (status);
CREATE INDEX IF NOT EXISTS idx_contests_voting_end ON public.contests (voting_end DESC);

-- ── Contest Entries ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.contest_entries (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contest_id  UUID NOT NULL REFERENCES public.contests(id) ON DELETE CASCADE,
  pet_id      UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  photo_url   TEXT NOT NULL,
  caption     TEXT CHECK (char_length(caption) <= 100),
  votes_count INTEGER NOT NULL DEFAULT 0,
  rank        INTEGER,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (contest_id, pet_id)
);

ALTER TABLE public.contest_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view contest entries" ON public.contest_entries
  FOR SELECT USING (TRUE);

CREATE POLICY "Users can submit entries for their pets" ON public.contest_entries
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own entries" ON public.contest_entries
  FOR DELETE USING (user_id = auth.uid());

CREATE POLICY "System can update votes and rank" ON public.contest_entries
  FOR UPDATE USING (TRUE);

CREATE INDEX IF NOT EXISTS idx_contest_entries_contest_id ON public.contest_entries (contest_id);
CREATE INDEX IF NOT EXISTS idx_contest_entries_votes ON public.contest_entries (contest_id, votes_count DESC);

-- ── Contest Votes ──────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.contest_votes (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entry_id   UUID NOT NULL REFERENCES public.contest_entries(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (entry_id, user_id)
);

ALTER TABLE public.contest_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view votes" ON public.contest_votes
  FOR SELECT USING (TRUE);

CREATE POLICY "Users can cast votes" ON public.contest_votes
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can remove their votes" ON public.contest_votes
  FOR DELETE USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_contest_votes_entry_id ON public.contest_votes (entry_id);
CREATE INDEX IF NOT EXISTS idx_contest_votes_user_id ON public.contest_votes (user_id);

-- ── RPC: Vote increment/decrement ─────────────────────────────────────────────

CREATE OR REPLACE FUNCTION increment_entry_votes(p_entry_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.contest_entries SET votes_count = votes_count + 1 WHERE id = p_entry_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION decrement_entry_votes(p_entry_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.contest_entries SET votes_count = GREATEST(0, votes_count - 1) WHERE id = p_entry_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
