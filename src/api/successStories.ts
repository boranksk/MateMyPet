import { supabase } from './supabase';
import { SuccessStory } from '../types/database';

export const getSuccessStories = async (featured = false): Promise<SuccessStory[]> => {
  let query = supabase
    .from('success_stories')
    .select('*')
    .eq('is_approved', true)
    .order('created_at', { ascending: false });

  if (featured) query = query.eq('is_featured', true);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as SuccessStory[];
};

export const getMySuccessStories = async (): Promise<SuccessStory[]> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('success_stories')
    .select('*')
    .eq('created_by', user.id)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as SuccessStory[];
};

export interface CreateSuccessStoryInput {
  matchId: string;
  title: string;
  description?: string;
  photos: string[];
  litterCount: number;
  birthDate?: string;
}

export const createSuccessStory = async (input: CreateSuccessStoryInput): Promise<SuccessStory> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('success_stories')
    .insert({
      match_id: input.matchId,
      created_by: user.id,
      title: input.title,
      description: input.description ?? null,
      photos: input.photos,
      litter_count: input.litterCount,
      birth_date: input.birthDate ?? null,
    })
    .select()
    .single();

  if (error) throw error;
  return data as SuccessStory;
};

export const likeSuccessStory = async (storyId: string): Promise<void> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from('success_story_likes')
    .insert({ story_id: storyId, user_id: user.id });

  await supabase.rpc('increment_success_story_likes', { story_id: storyId });
};

export const unlikeSuccessStory = async (storyId: string): Promise<void> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from('success_story_likes')
    .delete()
    .eq('story_id', storyId)
    .eq('user_id', user.id);

  await supabase.rpc('decrement_success_story_likes', { story_id: storyId });
};

export const checkIfLikedSuccessStory = async (storyId: string): Promise<boolean> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from('success_story_likes')
    .select('id')
    .eq('story_id', storyId)
    .eq('user_id', user.id)
    .single();

  return data !== null;
};

export const uploadSuccessStoryPhoto = async (uri: string, storyId: string, index: number): Promise<string> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const response = await fetch(uri);
  const blob = await response.blob();
  const ext = uri.split('.').pop() ?? 'jpg';
  const path = `${user.id}/${storyId}/${index}.${ext}`;

  const { error } = await supabase.storage
    .from('success-story-photos')
    .upload(path, blob, { upsert: true, contentType: `image/${ext}` });

  if (error) throw error;

  const { data } = supabase.storage.from('success-story-photos').getPublicUrl(path);
  return data.publicUrl;
};
