import { supabase } from './supabase';
import { PetStory } from '../types/database';

export const getStories = async (
  mode: 'explore' | 'following' = 'explore',
  limit = 20,
  offset = 0
): Promise<PetStory[]> => {
  let query = supabase
    .from('pet_stories')
    .select('*, pet:pets(*, owner:users(display_name))')
    .or('is_permanent.eq.true,expires_at.gt.' + new Date().toISOString())
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (mode === 'following') {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      query = query.in('owner_id', [user.id]);
    }
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as PetStory[];
};

export interface CreateStoryInput {
  petId: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  isPermanent: boolean;
}

export const createStory = async (input: CreateStoryInput): Promise<PetStory> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('pet_stories')
    .insert({
      pet_id: input.petId,
      owner_id: user.id,
      media_url: input.mediaUrl,
      media_type: input.mediaType,
      caption: input.caption ?? null,
      is_permanent: input.isPermanent,
    })
    .select()
    .single();

  if (error) throw error;
  return data as PetStory;
};

export const likeStory = async (storyId: string): Promise<void> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from('story_likes').insert({ story_id: storyId, user_id: user.id });
  // Increment likes_count via raw SQL increment
  await supabase.rpc('increment_story_likes', { p_story_id: storyId });
};

export const unlikeStory = async (storyId: string): Promise<void> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from('story_likes')
    .delete()
    .eq('story_id', storyId)
    .eq('user_id', user.id);
};

export const deleteStory = async (storyId: string): Promise<void> => {
  const { error } = await supabase.from('pet_stories').delete().eq('id', storyId);
  if (error) throw error;
};

export const incrementViews = async (storyId: string): Promise<void> => {
  await supabase.rpc('increment_story_views', { p_story_id: storyId });
};

export const checkIfLikedStory = async (storyId: string): Promise<boolean> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from('story_likes')
    .select('id')
    .eq('story_id', storyId)
    .eq('user_id', user.id)
    .single();

  return data !== null;
};
