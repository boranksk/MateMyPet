import { supabase } from './supabase';
import { Contest, ContestEntry } from '../types/database';

export const getContests = async (): Promise<Contest[]> => {
  const { data, error } = await supabase
    .from('contests')
    .select('*')
    .order('voting_end', { ascending: false })
    .limit(20);
  if (error) throw error;
  return (data ?? []) as Contest[];
};

export const getContestById = async (id: string): Promise<Contest | null> => {
  const { data, error } = await supabase
    .from('contests')
    .select('*')
    .eq('id', id)
    .single();
  if (error) return null;
  return data as Contest;
};

export const getContestEntries = async (contestId: string): Promise<ContestEntry[]> => {
  const { data, error } = await supabase
    .from('contest_entries')
    .select('*, pet:pets(*)')
    .eq('contest_id', contestId)
    .order('votes_count', { ascending: false });
  if (error) throw error;
  return (data ?? []) as ContestEntry[];
};

export const getMyEntry = async (contestId: string): Promise<ContestEntry | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('contest_entries')
    .select('*')
    .eq('contest_id', contestId)
    .eq('user_id', user.id)
    .single();

  return data as ContestEntry | null;
};

export const submitEntry = async (
  contestId: string,
  petId: string,
  photoUrl: string,
  caption?: string
): Promise<ContestEntry> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('contest_entries')
    .insert({
      contest_id: contestId,
      pet_id: petId,
      user_id: user.id,
      photo_url: photoUrl,
      caption: caption ?? null,
    })
    .select()
    .single();

  if (error) throw error;
  return data as ContestEntry;
};

export const voteForEntry = async (entryId: string): Promise<void> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('contest_votes')
    .insert({ entry_id: entryId, user_id: user.id });

  if (error) throw error;

  await supabase.rpc('increment_entry_votes', { p_entry_id: entryId });
};

export const removeVote = async (entryId: string): Promise<void> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from('contest_votes')
    .delete()
    .eq('entry_id', entryId)
    .eq('user_id', user.id);

  await supabase.rpc('decrement_entry_votes', { p_entry_id: entryId });
};

export const checkIfVoted = async (entryId: string): Promise<boolean> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from('contest_votes')
    .select('id')
    .eq('entry_id', entryId)
    .eq('user_id', user.id)
    .single();

  return data !== null;
};

export const uploadEntryPhoto = async (userId: string, uri: string): Promise<string> => {
  const response = await fetch(uri);
  const blob = await response.blob();
  const ext = uri.split('.').pop() ?? 'jpg';
  const path = `contest_entries/${userId}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from('pet-photos')
    .upload(path, blob, { upsert: true, contentType: `image/${ext}` });

  if (error) throw error;

  const { data } = supabase.storage.from('pet-photos').getPublicUrl(path);
  return data.publicUrl;
};
