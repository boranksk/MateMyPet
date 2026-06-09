import { supabase } from './supabase';
import { LostPet } from '../types/database';

export const getLostPets = async (species?: string): Promise<LostPet[]> => {
  let query = supabase
    .from('lost_pets')
    .select('*')
    .eq('status', 'lost')
    .order('created_at', { ascending: false })
    .limit(30);

  if (species) query = query.eq('species', species);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as LostPet[];
};

export const getLostPetById = async (id: string): Promise<LostPet | null> => {
  const { data, error } = await supabase
    .from('lost_pets')
    .select('*')
    .eq('id', id)
    .single();
  if (error) return null;
  return data as LostPet;
};

export const getMyLostPets = async (): Promise<LostPet[]> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('lost_pets')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as LostPet[];
};

export type CreateLostPetInput = Omit<LostPet, 'id' | 'user_id' | 'created_at' | 'status'>;

export const createLostPetListing = async (input: CreateLostPetInput): Promise<LostPet> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('lost_pets')
    .insert({ ...input, user_id: user.id })
    .select()
    .single();

  if (error) throw error;
  return data as LostPet;
};

export const updateLostPetStatus = async (
  id: string,
  status: LostPet['status']
): Promise<void> => {
  const { error } = await supabase
    .from('lost_pets')
    .update({ status })
    .eq('id', id);

  if (error) throw error;
};
