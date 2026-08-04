-- 012_contact_threads.sql
-- Adds "contact" conversations on top of the existing pet-to-pet `matches`
-- table, so users can message an adoption/lost-pet listing owner without a
-- swipe match. Real swipe matches (context='match') are untouched.

ALTER TABLE public.matches
  ALTER COLUMN pet2_id DROP NOT NULL,
  ADD COLUMN context TEXT NOT NULL DEFAULT 'match' CHECK (context IN ('match','adoption','lost_pet')),
  ADD COLUMN listing_id UUID,
  ADD COLUMN user1_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  ADD COLUMN user2_id UUID REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE public.matches
  ADD CONSTRAINT matches_context_participants_chk CHECK (
    (context = 'match' AND pet1_id IS NOT NULL AND pet2_id IS NOT NULL)
    OR
    (context <> 'match' AND user1_id IS NOT NULL AND user2_id IS NOT NULL AND listing_id IS NOT NULL)
  );

-- One contact thread per (pair of users, listing), regardless of who initiated it.
CREATE UNIQUE INDEX idx_matches_contact_unique ON public.matches (
  LEAST(user1_id, user2_id), GREATEST(user1_id, user2_id), listing_id
) WHERE context <> 'match';

CREATE INDEX idx_matches_user1 ON public.matches(user1_id);
CREATE INDEX idx_matches_user2 ON public.matches(user2_id);

-- MATCHES: widen visibility/insert to also cover user1/user2-based contact threads.
DROP POLICY IF EXISTS "matches_visible" ON public.matches;
CREATE POLICY "matches_visible" ON public.matches
  FOR SELECT USING (
    pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
    OR pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
    OR user1_id = auth.uid()
    OR user2_id = auth.uid()
  );

DROP POLICY IF EXISTS "matches_insert" ON public.matches;
CREATE POLICY "matches_insert" ON public.matches
  FOR INSERT WITH CHECK (
    (context = 'match' AND pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid()))
    OR
    (context <> 'match' AND user1_id = auth.uid())
  );

-- MESSAGES: a thread's participants now include user1/user2-based contact threads.
DROP POLICY IF EXISTS "messages_visible" ON public.messages;
CREATE POLICY "messages_visible" ON public.messages
  FOR SELECT USING (
    match_id IN (
      SELECT id FROM public.matches
      WHERE pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR user1_id = auth.uid()
         OR user2_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "messages_update_read" ON public.messages;
CREATE POLICY "messages_update_read" ON public.messages
  FOR UPDATE USING (
    match_id IN (
      SELECT id FROM public.matches
      WHERE pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR user1_id = auth.uid()
         OR user2_id = auth.uid()
    )
  );

-- MEETUPS: ChatScreen's "propose meetup" action is shared by contact threads too
-- (e.g. arranging pickup for an adopted/found pet), so widen the same way.
DROP POLICY IF EXISTS "meetups_visible" ON public.meetups;
CREATE POLICY "meetups_visible" ON public.meetups
  FOR SELECT USING (
    match_id IN (
      SELECT id FROM public.matches
      WHERE pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR user1_id = auth.uid()
         OR user2_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "meetups_update" ON public.meetups;
CREATE POLICY "meetups_update" ON public.meetups
  FOR UPDATE USING (
    match_id IN (
      SELECT id FROM public.matches
      WHERE pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR user1_id = auth.uid()
         OR user2_id = auth.uid()
    )
  );
