import { supabase } from './supabase';
import { AdoptionListing } from '../types/database';

export const getAdoptionListings = async (species?: string): Promise<AdoptionListing[]> => {
  let query = supabase
    .from('adoption_listings')
    .select('*')
    .eq('status', 'active')
    .eq('moderation_status', 'approved')
    .order('created_at', { ascending: false })
    .limit(30);

  if (species) query = query.eq('species', species);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as AdoptionListing[];
};

export const getAdoptionListingById = async (id: string): Promise<AdoptionListing | null> => {
  const { data, error } = await supabase
    .from('adoption_listings')
    .select('*')
    .eq('id', id)
    .single();
  if (error) return null;
  return data as AdoptionListing;
};

export const getMyAdoptionListings = async (): Promise<AdoptionListing[]> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('adoption_listings')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as AdoptionListing[];
};

export type CreateAdoptionInput = Omit<AdoptionListing, 'id' | 'user_id' | 'created_at' | 'status'>;

export const createAdoptionListing = async (input: CreateAdoptionInput): Promise<AdoptionListing> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('adoption_listings')
    .insert({ ...input, user_id: user.id })
    .select()
    .single();

  if (error) throw error;
  return data as AdoptionListing;
};

export const updateAdoptionListingPhotos = async (id: string, photos: string[]): Promise<void> => {
  const { error } = await supabase
    .from('adoption_listings')
    .update({ photos })
    .eq('id', id);

  if (error) throw error;
};

export const updateAdoptionStatus = async (
  id: string,
  status: AdoptionListing['status']
): Promise<void> => {
  const { error } = await supabase
    .from('adoption_listings')
    .update({ status })
    .eq('id', id);

  if (error) throw error;
};

export const getPendingAdoptionListings = async (): Promise<AdoptionListing[]> => {
  const { data, error } = await supabase
    .from('adoption_listings')
    .select('*')
    .eq('moderation_status', 'pending')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as AdoptionListing[];
};

export const approveAdoptionListing = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('adoption_listings')
    .update({ moderation_status: 'approved', rejection_reason: null, reviewed_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
};

export const rejectAdoptionListing = async (id: string, reason: string): Promise<void> => {
  const { error } = await supabase
    .from('adoption_listings')
    .update({ moderation_status: 'rejected', rejection_reason: reason, reviewed_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
};

export const uploadAdoptionPhoto = async (
  userId: string,
  uri: string,
  index: number
): Promise<string> => {
  const response = await fetch(uri);
  const blob = await response.blob();
  const ext = uri.split('.').pop() ?? 'jpg';
  const path = `adoption/${userId}/${Date.now()}_${index}.${ext}`;

  const { error } = await supabase.storage
    .from('pet-photos')
    .upload(path, blob, { upsert: true, contentType: `image/${ext}` });

  if (error) throw error;

  const { data } = supabase.storage.from('pet-photos').getPublicUrl(path);
  return data.publicUrl;
};
