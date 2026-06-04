import { supabase } from './supabase';
import { User } from '../types/database';

export const signUp = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const getProfile = async (userId: string): Promise<User | null> => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) return null;
  return data;
};

export const createProfile = async (
  userId: string,
  email: string,
  displayName: string,
  city: string,
  avatarUrl: string | null
): Promise<User> => {
  const { data, error } = await supabase
    .from('users')
    .insert({
      id: userId,
      email,
      display_name: displayName,
      avatar_url: avatarUrl,
      city,
      is_premium: false,
      premium_tier: 'free',
    })
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const updateProfile = async (userId: string, updates: Partial<User>): Promise<User> => {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const deleteAccount = async () => {
  const { error } = await supabase.auth.admin.deleteUser(
    (await supabase.auth.getUser()).data.user?.id ?? ''
  );
  if (error) throw error;
};
