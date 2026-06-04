import { supabase } from './supabase';
import { SwipeDirection, Match } from '../types/database';

export const recordSwipe = async (
  swiperPetId: string,
  swipedPetId: string,
  direction: SwipeDirection
): Promise<Match | null> => {
  await supabase.from('swipes').insert({
    swiper_pet_id: swiperPetId,
    swiped_pet_id: swipedPetId,
    direction,
  });

  if (direction === 'pass') return null;

  const { data: mutualSwipe } = await supabase
    .from('swipes')
    .select('*')
    .eq('swiper_pet_id', swipedPetId)
    .eq('swiped_pet_id', swiperPetId)
    .in('direction', ['like', 'superlike'])
    .single();

  if (!mutualSwipe) return null;

  const existing = await supabase
    .from('matches')
    .select('*')
    .or(
      `and(pet1_id.eq.${swiperPetId},pet2_id.eq.${swipedPetId}),and(pet1_id.eq.${swipedPetId},pet2_id.eq.${swiperPetId})`
    )
    .single();

  if (existing.data) return existing.data;

  const { data: match, error } = await supabase
    .from('matches')
    .insert({ pet1_id: swiperPetId, pet2_id: swipedPetId })
    .select()
    .single();

  if (error) return null;
  return match;
};

export const getDailyLimits = async (petId: string) => {
  const today = new Date().toISOString().split('T')[0];
  const { data } = await supabase
    .from('daily_limits')
    .select('*')
    .eq('pet_id', petId)
    .eq('date', today)
    .single();

  if (!data) {
    const { data: created } = await supabase
      .from('daily_limits')
      .insert({ pet_id: petId, date: today, swipes_used: 0, superlikes_used: 0 })
      .select()
      .single();
    return created;
  }
  return data;
};

export const incrementSwipeCount = async (petId: string, isSuperlike: boolean) => {
  const today = new Date().toISOString().split('T')[0];
  const limits = await getDailyLimits(petId);
  if (!limits) return;

  await supabase
    .from('daily_limits')
    .update({
      swipes_used: limits.swipes_used + 1,
      superlikes_used: isSuperlike ? limits.superlikes_used + 1 : limits.superlikes_used,
    })
    .eq('id', limits.id);
};
