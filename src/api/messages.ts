import { supabase } from './supabase';
import { Match, MatchContext, Message, Meetup } from '../types/database';

export const getMatches = async (petIds: string[], userId?: string): Promise<Match[]> => {
  if (petIds.length === 0 && !userId) return [];

  const orClauses = petIds.flatMap((id) => [`pet1_id.eq.${id}`, `pet2_id.eq.${id}`]);
  if (userId) orClauses.push(`user1_id.eq.${userId}`, `user2_id.eq.${userId}`);

  const { data, error } = await supabase
    .from('matches')
    .select('*, pet1:pet1_id(*), pet2:pet2_id(*), user1:user1_id(*), user2:user2_id(*)')
    .or(orClauses.join(','))
    .order('last_message_at', { ascending: false, nullsFirst: false });
  if (error) throw error;
  const matches = (data ?? []) as Match[];

  const matchIds = matches.filter((m) => m.last_message_at).map((m) => m.id);
  const latestByMatch = new Map<string, Match['last_message']>();
  if (matchIds.length > 0) {
    const { data: recentMessages } = await supabase
      .from('messages')
      .select('id, match_id, content, message_type, sender_id, is_read, delivered_at')
      .in('match_id', matchIds)
      .order('created_at', { ascending: false });

    (recentMessages ?? []).forEach((m) => {
      if (!latestByMatch.has(m.match_id)) latestByMatch.set(m.match_id, m);
    });

    // Approximate "delivered": the recipient's Messages tab has now loaded this
    // conversation, even if they haven't opened the chat itself yet.
    if (userId) {
      const undeliveredIds = (recentMessages ?? [])
        .filter((m) => m.sender_id !== userId && !m.delivered_at)
        .map((m) => m.id);
      if (undeliveredIds.length > 0) {
        await supabase.from('messages').update({ delivered_at: new Date().toISOString() }).in('id', undeliveredIds);
      }
    }
  }

  const unreadCountByMatch = new Map<string, number>();
  if (matchIds.length > 0 && userId) {
    const { data: unreadMessages } = await supabase
      .from('messages')
      .select('match_id')
      .in('match_id', matchIds)
      .eq('is_read', false)
      .neq('sender_id', userId);

    (unreadMessages ?? []).forEach((m) => {
      unreadCountByMatch.set(m.match_id, (unreadCountByMatch.get(m.match_id) ?? 0) + 1);
    });
  }

  const adoptionIds = matches.filter((m) => m.context === 'adoption' && m.listing_id).map((m) => m.listing_id!);
  const lostPetIds = matches.filter((m) => m.context === 'lost_pet' && m.listing_id).map((m) => m.listing_id!);
  const listingById = new Map<string, { pet_name: string; photos: string[] }>();

  if (adoptionIds.length > 0) {
    const { data: listings } = await supabase.from('adoption_listings').select('id, pet_name, photos').in('id', adoptionIds);
    (listings ?? []).forEach((l) => listingById.set(l.id, l));
  }
  if (lostPetIds.length > 0) {
    const { data: listings } = await supabase.from('lost_pets').select('id, pet_name, photos').in('id', lostPetIds);
    (listings ?? []).forEach((l) => listingById.set(l.id, l));
  }

  return matches.map((m) => {
    const listing = m.listing_id ? listingById.get(m.listing_id) : undefined;
    return {
      ...m,
      last_message: latestByMatch.get(m.id),
      unread_count: unreadCountByMatch.get(m.id) ?? 0,
      listing_pet_name: listing?.pet_name,
      listing_photo: listing?.photos?.[0] ?? null,
    };
  });
};

export const getOrCreateContactThread = async (
  context: Exclude<MatchContext, 'match'>,
  listingId: string,
  otherUserId: string
): Promise<Match> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  if (user.id === otherUserId) throw new Error('Cannot contact yourself');

  const { data: existing, error: findError } = await supabase
    .from('matches')
    .select('*')
    .eq('context', context)
    .eq('listing_id', listingId)
    .or(`and(user1_id.eq.${user.id},user2_id.eq.${otherUserId}),and(user1_id.eq.${otherUserId},user2_id.eq.${user.id})`)
    .maybeSingle();
  if (findError) throw findError;
  if (existing) return existing as Match;

  const { data, error } = await supabase
    .from('matches')
    .insert({ context, listing_id: listingId, user1_id: user.id, user2_id: otherUserId })
    .select()
    .single();
  if (error) throw error;
  return data as Match;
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
