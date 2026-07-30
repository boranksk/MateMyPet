import { supabase } from './supabase';
import { Match, Message, Meetup } from '../types/database';

export const getMatches = async (petIds: string[]): Promise<Match[]> => {
  if (petIds.length === 0) return [];
  const { data, error } = await supabase
    .from('matches')
    .select('*, pet1:pet1_id(*), pet2:pet2_id(*)')
    .or(petIds.map((id) => `pet1_id.eq.${id},pet2_id.eq.${id}`).join(','))
    .order('last_message_at', { ascending: false, nullsFirst: false });
  if (error) throw error;
  const matches = (data ?? []) as Match[];

  const matchIds = matches.filter((m) => m.last_message_at).map((m) => m.id);
  if (matchIds.length === 0) return matches;

  const { data: recentMessages } = await supabase
    .from('messages')
    .select('match_id, content, message_type, sender_id, is_read')
    .in('match_id', matchIds)
    .order('created_at', { ascending: false });

  const latestByMatch = new Map<string, Match['last_message']>();
  (recentMessages ?? []).forEach((m) => {
    if (!latestByMatch.has(m.match_id)) latestByMatch.set(m.match_id, m);
  });

  return matches.map((m) => ({ ...m, last_message: latestByMatch.get(m.id) }));
};

export const getMessages = async (matchId: string): Promise<Message[]> => {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('match_id', matchId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
};

export const sendMessage = async (
  matchId: string,
  senderId: string,
  content: string,
  type: 'text' | 'image' = 'text',
  imageUrl?: string
): Promise<Message> => {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      match_id: matchId,
      sender_id: senderId,
      content,
      image_url: imageUrl ?? null,
      message_type: type,
      meetup_data: null,
      is_read: false,
    })
    .select()
    .single();
  if (error) throw error;

  await supabase
    .from('matches')
    .update({ last_message_at: new Date().toISOString() })
    .eq('id', matchId);

  return data;
};

export const sendMeetupMessage = async (
  matchId: string,
  senderId: string,
  meetupId: string,
  scheduledAt: string,
  locationText: string
): Promise<Message> => {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      match_id: matchId,
      sender_id: senderId,
      content: null,
      image_url: null,
      message_type: 'meetup',
      meetup_data: { meetup_id: meetupId, scheduled_at: scheduledAt, location_text: locationText },
      is_read: false,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const proposeMeetup = async (
  matchId: string,
  proposedBy: string,
  scheduledAt: string,
  locationText: string
): Promise<Meetup> => {
  const { data, error } = await supabase
    .from('meetups')
    .insert({ match_id: matchId, proposed_by: proposedBy, scheduled_at: scheduledAt, location_text: locationText, status: 'pending' })
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const updateMeetupStatus = async (
  meetupId: string,
  status: 'accepted' | 'declined'
): Promise<void> => {
  const { error } = await supabase
    .from('meetups')
    .update({ status })
    .eq('id', meetupId);
  if (error) throw error;
};

export const markMessagesRead = async (matchId: string, userId: string): Promise<void> => {
  await supabase
    .from('messages')
    .update({ is_read: true })
    .eq('match_id', matchId)
    .neq('sender_id', userId)
    .eq('is_read', false);
};

export const subscribeToMessages = (
  matchId: string,
  onMessage: (message: Message) => void
) => {
  return supabase
    .channel(`messages:${matchId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `match_id=eq.${matchId}` },
      (payload) => onMessage(payload.new as Message)
    )
    .subscribe();
};
