export type PetSpecies = 'dog' | 'cat' | 'rabbit' | 'bird' | 'other';
export type PetGender = 'male' | 'female';
export type PetSize = 'small' | 'medium' | 'large';
export type SwipeDirection = 'like' | 'pass' | 'superlike';
export type MessageType = 'text' | 'image' | 'meetup';
export type MeetupStatus = 'pending' | 'accepted' | 'declined' | 'done';
export type PremiumTier = 'free' | 'premium' | 'breeder_pro';

export type PersonalityTag =
  | 'playful'
  | 'calm'
  | 'energetic'
  | 'shy'
  | 'social'
  | 'stubborn'
  | 'gentle'
  | 'protective';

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
  is_neutered: boolean;
  vet_certificate_url: string | null;
  photos: string[];
  is_active: boolean;
  is_verified: boolean;
  boost_expires_at: string | null;
  created_at: string;
}

export interface Swipe {
  id: string;
  swiper_pet_id: string;
  swiped_pet_id: string;
  direction: SwipeDirection;
  created_at: string;
}

export interface Match {
  id: string;
  pet1_id: string;
  pet2_id: string;
  created_at: string;
  last_message_at: string | null;
  pet1?: Pet;
  pet2?: Pet;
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
