import { supabase } from './supabase';
import { Pet } from '../types/database';
import { SwipeFilters } from '../types/app';
import { haversineDistance } from '../utils/distance';
import { getSpeciesDef } from '../data/species';

export const getMyPets = async (ownerId: string): Promise<Pet[]> => {
  const { data, error } = await supabase
    .from('pets')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
};

export const setPetActive = async (petId: string, isActive: boolean): Promise<void> => {
  const { error } = await supabase.from('pets').update({ is_active: isActive }).eq('id', petId);
  if (error) throw error;
};

export const getPetById = async (petId: string): Promise<Pet | null> => {
  const { data, error } = await supabase
    .from('pets')
    .select('*, owner:users(display_name, avatar_url, city)')
    .eq('id', petId)
    .single();
  if (error) return null;
  return data;
};

export const createPet = async (
  pet: Omit<Pet, 'id' | 'created_at'>
): Promise<Pet> => {
  const { data, error } = await supabase
    .from('pets')
    .insert(pet)
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const updatePet = async (petId: string, updates: Partial<Pet>): Promise<Pet> => {
  const { data, error } = await supabase
    .from('pets')
    .update(updates)
    .eq('id', petId)
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const getDiscoverPets = async (
  activePet: Pet,
  filters: SwipeFilters,
  myLocation?: { lat: number | null; lng: number | null } | null
): Promise<Pet[]> => {
  const alreadySwiped = await supabase
    .from('swipes')
    .select('swiped_pet_id')
    .eq('swiper_pet_id', activePet.id);

  const swipedIds = (alreadySwiped.data ?? []).map((s) => s.swiped_pet_id);

  let query = supabase
    .from('pets')
    .select('*, owner:users(lat,lng)')
    .eq('is_active', true)
    .eq('moderation_status', 'approved')
    .neq('owner_id', activePet.owner_id)
    // A pet can only ever match within its own species — different species
    // can't produce offspring (and for "umbrella" categories like Lizard or
    // Snake, also can't legally/biologically interbreed across sub-types).
    .eq('species', activePet.species);

  const speciesDef = getSpeciesDef(activePet.species);
  if (speciesDef && !speciesDef.crossbreedable) {
    // The "breed" here is actually a distinct species (e.g. Gecko vs Iguana) —
    // enforce an exact match the same way we enforce species above.
    query = query.eq('breed', activePet.breed);
  } else if (filters.breed) {
    // Crossbreedable species: breed is just an optional preference filter.
    query = query.eq('breed', filters.breed);
  }

  if (swipedIds.length > 0) {
    query = query.not('id', 'in', `(${swipedIds.join(',')})`);
  }

  if (filters.gender) {
    query = query.eq('gender', filters.gender);
  }

  if (filters.sizes.length > 0) {
    query = query.in('size', filters.sizes);
  }

  if (filters.verifiedOnly) {
    query = query.eq('is_verified', true);
  }

  // Urgent (in-heat) pets appear first; secondary sort by created_at
  const { data, error } = await query
    .order('is_urgent', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(30);

  if (error) throw error;

  const rows = (data ?? []) as (Pet & { owner?: { lat: number | null; lng: number | null } })[];

  const withDistance: Pet[] = rows.map(({ owner, ...pet }) => {
    const distance_km =
      myLocation?.lat != null && myLocation?.lng != null && owner?.lat != null && owner?.lng != null
        ? haversineDistance(myLocation.lat, myLocation.lng, owner.lat, owner.lng)
        : null;
    return { ...pet, distance_km };
  });

  const inRange = myLocation?.lat != null && myLocation?.lng != null
    ? withDistance.filter((p) => p.distance_km == null || p.distance_km <= filters.maxDistance)
    : withDistance;

  inRange.sort((a, b) => {
    if (!!a.is_urgent !== !!b.is_urgent) return a.is_urgent ? -1 : 1;
    return (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity);
  });

  return inRange;
};

export const activateUrgentMode = async (petId: string): Promise<void> => {
  const now = new Date();
  const expires = new Date(now);
  expires.setDate(expires.getDate() + 14);

  const { error } = await supabase
    .from('pets')
    .update({
      is_urgent: true,
      urgent_activated_at: now.toISOString(),
      urgent_expires_at: expires.toISOString(),
    })
    .eq('id', petId);

  if (error) throw error;
};

export const deactivateUrgentMode = async (petId: string): Promise<void> => {
  const { error } = await supabase
    .from('pets')
    .update({
      is_urgent: false,
      urgent_activated_at: null,
      urgent_expires_at: null,
    })
    .eq('id', petId);

  if (error) throw error;
};

export const getPendingPets = async (): Promise<Pet[]> => {
  const { data, error } = await supabase
    .from('pets')
    .select('*')
    .eq('moderation_status', 'pending')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
};

export const approvePet = async (petId: string): Promise<void> => {
  const { error } = await supabase
    .from('pets')
    .update({
      moderation_status: 'approved',
      rejection_reason: null,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', petId);
  if (error) throw error;
};

export const rejectPet = async (petId: string, reason: string): Promise<void> => {
  const { error } = await supabase
    .from('pets')
    .update({
      moderation_status: 'rejected',
      rejection_reason: reason,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', petId);
  if (error) throw error;
};
