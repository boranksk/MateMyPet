-- 015_message_delivery_status.sql
-- Adds a "delivered" state between sent and read for chat message ticks.
-- The app has no push-notification infrastructure to detect true on-device
-- delivery, so delivered_at is approximated client-side: it's stamped the
-- first time the recipient's Messages tab loads a match containing the
-- message (see getMatches in api/messages.ts), even if they haven't opened
-- that specific conversation yet. No RLS change needed — the existing
-- messages_update_read policy already lets match participants update any
-- column on messages within their own matches.

ALTER TABLE public.messages
  ADD COLUMN delivered_at TIMESTAMPTZ;
