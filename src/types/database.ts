export type PetSpecies =
  | 'dog'
  | 'cat'
  | 'rabbit'
  | 'hamster'
  | 'budgie'
  | 'parrot'
  | 'guinea_pig'
  | 'pigeon'
  | 'turtle'
  | 'lizard'
  | 'snake'
  | 'amphibian'
  | 'arthropod'
  | 'poultry'
  | 'songbird'
  | 'rat'
  | 'ferret'
  | 'horse'
  | 'farm_animal'
  | 'aquarium_fish'
  | 'shrimp_snail'
  | 'bird'
  | 'other';
export type PetGender = 'male' | 'female';
export type PetSize = 'small' | 'medium' | 'large';
export type SwipeDirection = 'like' | 'pass' | 'superlike';
export type MessageType = 'text' | 'image' | 'meetup';
export type MeetupStatus = 'pending' | 'accepted' | 'declined' | 'done';
export type PremiumTier = 'free' | 'premium' | 'breeder_pro';
export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export type PersonalityTag =
  | 'playful'
  | 'calm'
  | 'energetic'
  | 'shy'
  | 'social'
  | 'stubborn'
  | 'gentle'
  | 'protective'
  | 'talkative'
  | 'explorer'
  | 'attentionSeeker'
  | 'princess'
  | 'king'
  | 'curious'
  | 'naughty';

export type PersonalityType =
  | 'boldLider'
  | 'sosyalKelebek'
  | 'kucakAyisi'
  | 'enerjiTopu'
  | 'merakliKasif'
  | 'utangacTatli'
  | 'asilPrenses'
  | 'sadikKoruyucu'
  | 'merakliGozlemci'
  | 'kesifci'
  | 'yaramazMaceraci'
  | 'ilgiOdagi'
  | 'konuskan';

export interface User {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  city: string | null;
  lat: number | null;
  lng: number | null;
  is_premium: boolean;
  premium_tier: PremiumTier;
  is_admin?: boolean;
  is_location_override?: boolean;
  is_banned?: boolean;
  ban_reason?: string | null;
  created_at: string;
}

export interface Pet {
  id: string;
  owner_id: string;
  name: string;
  species: PetSpecies;
  breed: string | null;
  dob: string | null;
  gender: PetGender;
  size: PetSize;
  bio: string | null;
  personality_tags: PersonalityTag[];
  is_vaccinated: boolean;
  vaccine_karma?: boolean;
  vaccine_kuduz?: boolean;
  vaccine_losemi?: boolean;
  is_dewormed?: boolean;
  is_neutered: boolean;
  vet_certificate_url: string | null;
  photos: string[];
  is_active: boolean;
  is_verified: boolean;
  boost_expires_at: string | null;
  personality_type?: PersonalityType | null;
  is_urgent?: boolean;
  urgent_activated_at?: string | null;
  urgent_expires_at?: string | null;
  moderation_status?: ModerationStatus;
  rejection_reason?: string | null;
  reviewed_at?: string | null;
  /** Computed client-side from the owner's location, not a DB column. */
  distance_km?: number | null;
  created_at: string;
  /** Joined from `users` for display purposes, not a DB column on `pets`. */
  owner?: { display_name: string | null; avatar_url: string | null; city: string | null };
}

export interface Swipe {
  id: string;
  swiper_pet_id: string;
  swiped_pet_id: string;
  direction: SwipeDirection;
  created_at: string;
}

export type MatchContext = 'match' | 'adoption' | 'lost_pet';

export interface Match {
  id: string;
  pet1_id: string | null;
  pet2_id: string | null;
  created_at: string;
  last_message_at: string | null;
  context: MatchContext;
  listing_id: string | null;
  user1_id: string | null;
  user2_id: string | null;
  pet1?: Pet;
  pet2?: Pet;
  user1?: User;
  user2?: User;
  /** Joined from `messages` for list preview, not a DB column on `matches`. */
  last_message?: { content: string | null; message_type: MessageType; sender_id: string; is_read: boolean };
  /** Count of unread messages not sent by the current user, not a DB column. */
  unread_count?: number;
  /** Joined from `adoption_listings`/`lost_pets` for contact threads (context != 'match'), not a DB column. */
  listing_pet_name?: string;
  listing_photo?: string | null;
}

export interface MeetupData {
  scheduled_at: string;
  location_text: string;
  meetup_id: string;
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  content: string | null;
  image_url: string | null;
  message_type: MessageType;
  meetup_data: MeetupData | null;
  is_read: boolean;
  delivered_at: string | null;
  created_at: string;
}

export interface Meetup {
  id: string;
  match_id: string;
  proposed_by: string;
  scheduled_at: string;
  location_text: string;
  status: MeetupStatus;
  created_at: string;
}

export interface DailyLimit {
  id: string;
  pet_id: string;
  date: string;
  swipes_used: number;
  superlikes_used: number;
}

export type StoryMediaType = 'image' | 'video';

export interface PetStory {
  id: string;
  pet_id: string;
  owner_id: string;
  media_url: string;
  media_type: StoryMediaType;
  caption: string | null;
  is_permanent: boolean;
  likes_count: number;
  views_count: number;
  created_at: string;
  expires_at: string | null;
  pet?: Pet;
  is_liked?: boolean;
}

export interface SuccessStory {
  id: string;
  match_id: string;
  created_by: string;
  title: string;
  description: string | null;
  photos: string[];
  litter_count: number;
  birth_date: string | null;
  is_approved: boolean;
  is_featured: boolean;
  likes_count: number;
  created_at: string;
  pet1?: Pet;
  pet2?: Pet;
  is_liked?: boolean;
}

export interface AdoptionListing {
  id: string;
  user_id: string;
  pet_name: string;
  species: string;
  breed: string | null;
  age_estimate: string | null;
  gender: string | null;
  size: string | null;
  photos: string[];
  description: string;
  city: string;
  lat: number | null;
  lng: number | null;
  is_from_shelter: boolean;
  shelter_name: string | null;
  status: 'active' | 'adopted' | 'closed';
  moderation_status?: ModerationStatus;
  rejection_reason?: string | null;
  reviewed_at?: string | null;
  created_at: string;
}

export interface LostPet {
  id: string;
  user_id: string;
  pet_id: string | null;
  pet_name: string;
  species: string;
  breed: string | null;
  description: string;
  photos: string[];
  last_seen_lat: number | null;
  last_seen_lng: number | null;
  last_seen_date: string;
  last_seen_address: string;
  contact_phone: string;
  reward_amount: number | null;
  status: 'lost' | 'found' | 'closed';
  moderation_status?: ModerationStatus;
  rejection_reason?: string | null;
  reviewed_at?: string | null;
  created_at: string;
}

export interface Contest {
  id: string;
  title_tr: string;
  title_en: string;
  description_tr: string;
  description_en: string;
  theme_emoji: string;
  submission_start: string;
  submission_end: string;
  voting_start: string;
  voting_end: string;
  status: 'upcoming' | 'submissions' | 'voting' | 'ended';
  created_at: string;
}

export interface ContestEntry {
  id: string;
  contest_id: string;
  pet_id: string;
  user_id: string;
  photo_url: string;
  caption: string | null;
  votes_count: number;
  rank: number | null;
  created_at: string;
  pet?: Pet;
  has_voted?: boolean;
}

export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: Omit<User, 'created_at'>;
        Update: Partial<Omit<User, 'id' | 'created_at'>>;
        Relationships: [];
      };
      pets: {
        Row: Pet;
        Insert: Omit<Pet, 'id' | 'created_at'>;
        Update: Partial<Omit<Pet, 'id' | 'created_at'>>;
        Relationships: [];
      };
      swipes: {
        Row: Swipe;
        Insert: Omit<Swipe, 'id' | 'created_at'>;
        Update: Partial<Omit<Swipe, 'id' | 'created_at'>>;
        Relationships: [];
      };
      matches: {
        Row: Match;
        Insert: Omit<Match, 'id' | 'created_at' | 'pet1' | 'pet2'>;
        Update: Partial<Omit<Match, 'id' | 'created_at' | 'pet1' | 'pet2'>>;
        Relationships: [];
      };
      messages: {
        Row: Message;
        Insert: Omit<Message, 'id' | 'created_at'>;
        Update: Partial<Omit<Message, 'id' | 'created_at'>>;
        Relationships: [];
      };
      meetups: {
        Row: Meetup;
        Insert: Omit<Meetup, 'id' | 'created_at'>;
        Update: Partial<Omit<Meetup, 'id' | 'created_at'>>;
        Relationships: [];
      };
      daily_limits: {
        Row: DailyLimit;
        Insert: Omit<DailyLimit, 'id'>;
        Update: Partial<Omit<DailyLimit, 'id'>>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
