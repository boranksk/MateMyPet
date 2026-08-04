-- 013_secure_message_insert.sql
-- messages_insert / meetups_insert previously only checked that the caller
-- claimed to be the sender (sender_id = auth.uid() / proposed_by = auth.uid()),
-- without verifying the caller is actually a participant of the match_id they're
-- writing into. Anyone who knew/guessed a match_id could insert a message or
-- meetup proposal into a conversation they're not part of. This tightens both
-- policies to also require match membership, same participant check used by
-- messages_visible/meetups_visible.

DROP POLICY IF EXISTS "messages_insert" ON public.messages;
CREATE POLICY "messages_insert" ON public.messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid()
    AND match_id IN (
      SELECT id FROM public.matches
      WHERE pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR user1_id = auth.uid()
         OR user2_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "meetups_insert" ON public.meetups;
CREATE POLICY "meetups_insert" ON public.meetups
  FOR INSERT WITH CHECK (
    proposed_by = auth.uid()
    AND match_id IN (
      SELECT id FROM public.matches
      WHERE pet1_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR pet2_id IN (SELECT id FROM public.pets WHERE owner_id = auth.uid())
         OR user1_id = auth.uid()
         OR user2_id = auth.uid()
    )
  );
