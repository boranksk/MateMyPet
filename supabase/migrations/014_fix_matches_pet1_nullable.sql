-- 014_fix_matches_pet1_nullable.sql
-- Bug fix: migration 012 dropped the NOT NULL constraint on matches.pet2_id
-- but forgot pet1_id, even though matches_context_participants_chk already
-- assumes both are nullable for context <> 'match'. This left contact-thread
-- inserts failing with "null value in column pet1_id violates not-null
-- constraint".

ALTER TABLE public.matches
  ALTER COLUMN pet1_id DROP NOT NULL;
