import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
  PetWizard: { editPetId?: string };
  PetDetail: { petId: string };
  Chat: { matchId: string; petName: string; petPhoto: string };
  MeetupProposal: { matchId: string };
  Paywall: undefined;
  Settings: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type MainTabParamList = {
  Discover: undefined;
  Matches: undefined;
  Profile: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  BottomTabScreenProps<MainTabParamList, T>;

export interface SwipeFilters {
  species: string[];
  gender: string | null;
  minAge: number;
  maxAge: number;
  maxDistance: number;
  sizes: string[];
  verifiedOnly: boolean;
}

export const DEFAULT_FILTERS: SwipeFilters = {
  species: [],
  gender: null,
  minAge: 0,
  maxAge: 15,
  maxDistance: 50,
  sizes: [],
  verifiedOnly: false,
};
