-- 006_pet_moderation.sql
-- Pet profile moderation (admin approve/reject before a pet is visible to others)

-- ── Admin flag ───────────────────────────────────────────────────────────────

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT FALSE;

-- ── Moderation columns on pets ────────────────────────────────────────────────

ALTER TABLE public.pets
  ADD COLUMN IF NOT EXISTS moderation_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_pets_moderation_status ON public.pets (moderation_status);

-- Pets created before this migration are already live in production; grandfather them in.
UPDATE public.pets SET moderation_status = 'approved' WHERE moderation_status = 'pending';

-- ── Enforce that only admins can change moderation fields ────────────────────
-- Pet owners can update their own row (pets_own_all policy), but the columns
-- below must only ever be changed by an admin review action, regardless of
-- what the client sends.

CREATE OR REPLACE FUNCTION public.protect_pet_moderation_fields()
RETURNS TRIGGER AS $$
DECLARE
  caller_is_admin BOOLEAN;
BEGIN
  SELECT is_admin INTO caller_is_admin FROM public.users WHERE id = auth.uid();

  IF NOT COALESCE(caller_is_admin, FALSE) THEN
    IF TG_OP = 'INSERT' THEN
      NEW.moderation_status := 'pending';
      NEW.rejection_reason := NULL;
      NEW.reviewed_at := NULL;
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.moderation_status := OLD.moderation_status;
      NEW.rejection_reason := OLD.rejection_reason;
      NEW.reviewed_at := OLD.reviewed_at;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS trg_protect_pet_moderation ON public.pets;
CREATE TRIGGER trg_protect_pet_moderation
  BEFORE INSERT OR UPDATE ON public.pets
  FOR EACH ROW EXECUTE FUNCTION public.protect_pet_moderation_fields();

-- ── RLS: only approved + active pets are visible to other users ──────────────

DROP POLICY IF EXISTS "pets_read_active" ON public.pets;
CREATE POLICY "pets_read_active" ON public.pets
  FOR SELECT USING (is_active = TRUE AND moderation_status = 'approved');

-- ── RLS: admins can see and update every pet (needed for the review queue) ───

CREATE POLICY "pets_admin_select" ON public.pets
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = TRUE)
  );

CREATE POLICY "pets_admin_update" ON public.pets
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = TRUE)
  );
