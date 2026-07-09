import { supabase } from './supabase';
import { User } from '../types/database';

export const signUp = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  // Supabase returns an empty identities array when the email already
  // belongs to a confirmed account (no error, to avoid email enumeration).
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    throw new Error('EMAIL_ALREADY_REGISTERED');
  }
  return data;
};

export const verifySignupCode = async (email: string, code: string) => {
  const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: 'signup' });
  if (error) throw error;
  return data;
};

export const resendSignupCode = async (email: string) => {
  const { error } = await supabase.auth.resend({ type: 'signup', email });
  if (error) throw error;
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
  if (error) {
    console.log('[auth] getProfile error:', error.code, error.message);
    return null;
  }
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

export const getAllUsers = async (): Promise<User[]> => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
};

export const banUser = async (userId: string, reason: string): Promise<void> => {
  const { error } = await supabase
    .from('users')
    .update({ is_banned: true, ban_reason: reason })
    .eq('id', userId);
  if (error) throw error;
};

export const unbanUser = async (userId: string): Promise<void> => {
  const { error } = await supabase
    .from('users')
    .update({ is_banned: false, ban_reason: null })
    .eq('id', userId);
  if (error) throw error;
};
