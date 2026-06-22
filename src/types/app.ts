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
  Paywall: { featureKey?: string };
  Settings: undefined;
  WhoLikedYou: undefined;
  UrgentMode: { petId: string };
  AdoptionListings: undefined;
  CreateAdoption: undefined;
  AdoptionDetail: { listingId: string };
  LostPets: undefined;
  CreateLostPet: undefined;
  LostPetDetail: { lostPetId: string };
  ReportSighting: { lostPetId: string };
  Contests: undefined;
  ContestDetail: { contestId: string };
  SubmitEntry: { contestId: string };
  PersonalityTest: { petId?: string; returnToWizard?: boolean };
  PuppyPreview: { pet1Id: string; pet2Id: string };
  SuccessStories: undefined;
  CreateSuccessStory: { matchId?: string };
  CreateStory: undefined;
  ModerationStatus: { petId: string };
  AdminReview: undefined;
  AdminUsers: undefined;
  ChangeLocation: undefined;
  Filters: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  VerifyEmail: { email: string };
};

export type MainTabParamList = {
  Discover: undefined;
  Stories: undefined;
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
  /** Only used for crossbreedable species (e.g. find only British cats). Null = any breed. */
  breed: string | null;
  gender: string | null;
  minAge: number;
  maxAge: number;
  maxDistance: number;
  sizes: string[];
  verifiedOnly: boolean;
}

export const DEFAULT_FILTERS: SwipeFilters = {
  breed: null,
  gender: null,
  minAge: 0,
  maxAge: 15,
  maxDistance: 50,
  sizes: [],
  verifiedOnly: false,
};
