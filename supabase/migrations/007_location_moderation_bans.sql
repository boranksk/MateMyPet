-- 007_location_moderation_bans.sql
-- Location passport flag, moderation for adoption/lost-pet listings, user bans

-- ── Location passport (premium manual location override) ─────────────────────

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS is_location_override BOOLEAN NOT NULL DEFAULT FALSE;

-- ── User bans ──────────────────────────────────────────────────────────────────

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS is_banned BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS ban_reason TEXT;

-- Only an admin may set ban fields, same trigger pattern as pet moderation.
CREATE OR REPLACE FUNCTION public.protect_user_ban_fields()
RETURNS TRIGGER AS $$
DECLARE
  caller_is_admin BOOLEAN;
BEGIN
  SELECT is_admin INTO caller_is_admin FROM public.users WHERE id = auth.uid();

  IF NOT COALESCE(caller_is_admin, FALSE) THEN
    NEW.is_banned := OLD.is_banned;
    NEW.ban_reason := OLD.ban_reason;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS trg_protect_user_ban ON public.users;
CREATE TRIGGER trg_protect_user_ban
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.protect_user_ban_fields();

-- Admins can update any user row (needed to ban/unban); they already could SELECT (users_read_others).
CREATE POLICY "users_admin_update" ON public.users
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.is_admin = TRUE)
  );

-- Banned users' pets must not be discoverable by others.
DROP POLICY IF EXISTS "pets_read_active" ON public.pets;
CREATE POLICY "pets_read_active" ON public.pets
  FOR SELECT USING (
    is_active = TRUE
    AND moderation_status = 'approved'
    AND owner_id NOT IN (SELECT id FROM public.users WHERE is_banned = TRUE)
  );

-- ── Adoption listings moderation ────────────────────────────────────────────────

ALTER TABLE public.adoption_listings
  ADD COLUMN IF NOT EXISTS moderation_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;

UPDATE public.adoption_listings SET moderation_status = 'approved' WHERE moderation_status = 'pending';

CREATE INDEX IF NOT EXISTS idx_adoption_listings_moderation ON public.adoption_listings (moderation_status);

CREATE OR REPLACE FUNCTION public.protect_adoption_moderation_fields()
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

DROP TRIGGER IF EXISTS trg_protect_adoption_moderation ON public.adoption_listings;
CREATE TRIGGER trg_protect_adoption_moderation
  BEFORE INSERT OR UPDATE ON public.adoption_listings
  FOR EACH ROW EXECUTE FUNCTION public.protect_adoption_moderation_fields();

DROP POLICY IF EXISTS "Anyone can view active adoption listings" ON public.adoption_listings;
CREATE POLICY "Anyone can view active adoption listings" ON public.adoption_listings
  FOR SELECT USING ((status = 'active' AND moderation_status = 'approved') OR user_id = auth.uid());

CREATE POLICY "adoption_listings_admin_select" ON public.adoption_listings
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = TRUE)
  );

CREATE POLICY "adoption_listings_admin_update" ON public.adoption_listings
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = TRUE)
  );

-- ── Lost pet listings moderation ────────────────────────────────────────────────

ALTER TABLE public.lost_pets
  ADD COLUMN IF NOT EXISTS moderation_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;

UPDATE public.lost_pets SET moderation_status = 'approved' WHERE moderation_status = 'pending';

CREATE INDEX IF NOT EXISTS idx_lost_pets_moderation ON public.lost_pets (moderation_status);

CREATE OR REPLACE FUNCTION public.protect_lost_pet_moderation_fields()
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

DROP TRIGGER IF EXISTS trg_protect_lost_pet_moderation ON public.lost_pets;
CREATE TRIGGER trg_protect_lost_pet_moderation
  BEFORE INSERT OR UPDATE ON public.lost_pets
  FOR EACH ROW EXECUTE FUNCTION public.protect_lost_pet_moderation_fields();

DROP POLICY IF EXISTS "Anyone can view active lost pet listings" ON public.lost_pets;
CREATE POLICY "Anyone can view active lost pet listings" ON public.lost_pets
  FOR SELECT USING ((status = 'lost' AND moderation_status = 'approved') OR user_id = auth.uid());

CREATE POLICY "lost_pets_admin_select" ON public.lost_pets
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = TRUE)
  );

CREATE POLICY "lost_pets_admin_update" ON public.lost_pets
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND is_admin = TRUE)
  );
