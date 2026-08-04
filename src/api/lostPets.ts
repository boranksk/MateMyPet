import { supabase } from './supabase';
import { LostPet } from '../types/database';

export const getLostPets = async (species?: string): Promise<LostPet[]> => {
  let query = supabase
    .from('lost_pets')
    .select('*')
    .eq('status', 'lost')
    .eq('moderation_status', 'approved')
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

export const uploadLostPetPhoto = async (
  userId: string,
  uri: string,
  index: number
): Promise<string> => {
  const response = await fetch(uri);
  const blob = await response.blob();
  const ext = uri.split('.').pop() ?? 'jpg';
  const path = `lost-pets/${userId}/${Date.now()}_${index}.${ext}`;

  const { error } = await supabase.storage
    .from('pet-photos')
    .upload(path, blob, { upsert: true, contentType: `image/${ext}` });

  if (error) throw error;

  const { data } = supabase.storage.from('pet-photos').getPublicUrl(path);
  return data.publicUrl;
};

export const updateLostPetPhotos = async (id: string, photos: string[]): Promise<void> => {
  const { error } = await supabase
    .from('lost_pets')
    .update({ photos })
    .eq('id', id);

  if (error) throw error;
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

export const getPendingLostPets = async (): Promise<LostPet[]> => {
  const { data, error } = await supabase
    .from('lost_pets')
    .select('*')
    .eq('moderation_status', 'pending')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as LostPet[];
};

export const approveLostPet = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('lost_pets')
    .update({ moderation_status: 'approved', rejection_reason: null, reviewed_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
};

export const rejectLostPet = async (id: string, reason: string): Promise<void> => {
  const { error } = await supabase
    .from('lost_pets')
    .update({ moderation_status: 'rejected', rejection_reason: reason, reviewed_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
};
