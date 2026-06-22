-- 008_health_details.sql
-- Granular vaccine tracking + deworming status for pets

ALTER TABLE public.pets
  ADD COLUMN IF NOT EXISTS vaccine_karma BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS vaccine_kuduz BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS vaccine_losemi BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS is_dewormed BOOLEAN NOT NULL DEFAULT FALSE;
