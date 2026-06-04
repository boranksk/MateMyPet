import { supabase } from './supabase';
import { Pet } from '../types/database';
import { SwipeFilters } from '../types/app';

export const getMyPets = async (ownerId: string): Promise<Pet[]> => {
  const { data, error } = await supabase
    .from('pets')
    .select('*')
    .eq('owner_id', ownerId)
    .eq('is_active', true)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
};

export const getPetById = async (petId: string): Promise<Pet | null> => {
  const { data, error } = await supabase
    .from('pets')
    .select('*')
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
  activePetId: string,
  ownerId: string,
  filters: SwipeFilters
): Promise<Pet[]> => {
  const alreadySwiped = await supabase
    .from('swipes')
    .select('swiped_pet_id')
    .eq('swiper_pet_id', activePetId);

  const swipedIds = (alreadySwiped.data ?? []).map((s) => s.swiped_pet_id);

  let query = supabase
    .from('pets')
    .select('*')
    .eq('is_active', true)
    .neq('owner_id', ownerId);

  if (swipedIds.length > 0) {
    query = query.not('id', 'in', `(${swipedIds.join(',')})`);
  }

  if (filters.species.length > 0) {
    query = query.in('species', filters.species);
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

  const { data, error } = await query.limit(30);
  if (error) throw error;
  return data ?? [];
};
