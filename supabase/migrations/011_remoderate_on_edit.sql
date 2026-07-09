-- 011_remoderate_on_edit.sql
-- When a non-admin edits a pet's visible content (name, photos, bio, ...),
-- the pet goes back to 'pending' so an admin must approve it again before
-- other users can see it. Status toggles (is_active, is_urgent) do NOT
-- trigger re-review.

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
      -- moderation fields are admin-only
      NEW.moderation_status := OLD.moderation_status;
      NEW.rejection_reason := OLD.rejection_reason;
      NEW.reviewed_at := OLD.reviewed_at;

      -- content edits send the pet back to review
      IF NEW.name IS DISTINCT FROM OLD.name
        OR NEW.species IS DISTINCT FROM OLD.species
        OR NEW.breed IS DISTINCT FROM OLD.breed
        OR NEW.dob IS DISTINCT FROM OLD.dob
        OR NEW.gender IS DISTINCT FROM OLD.gender
        OR NEW.size IS DISTINCT FROM OLD.size
        OR NEW.bio IS DISTINCT FROM OLD.bio
        OR NEW.photos IS DISTINCT FROM OLD.photos
        OR NEW.vet_certificate_url IS DISTINCT FROM OLD.vet_certificate_url
      THEN
        NEW.moderation_status := 'pending';
        NEW.rejection_reason := NULL;
        NEW.reviewed_at := NULL;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;
