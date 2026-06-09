import { create } from 'zustand';
import { PersonalityType } from '../types/database';

interface UIState {
  isFiltersOpen: boolean;
  isMeetupModalOpen: boolean;
  newMatchPet: { name: string; photo: string } | null;
  pendingPersonalityType: PersonalityType | null;
  setFiltersOpen: (open: boolean) => void;
  setMeetupModalOpen: (open: boolean) => void;
  showNewMatch: (pet: { name: string; photo: string } | null) => void;
  setPendingPersonalityType: (type: PersonalityType | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isFiltersOpen: false,
  isMeetupModalOpen: false,
  newMatchPet: null,
  pendingPersonalityType: null,
  setFiltersOpen: (isFiltersOpen) => set({ isFiltersOpen }),
  setMeetupModalOpen: (isMeetupModalOpen) => set({ isMeetupModalOpen }),
  showNewMatch: (newMatchPet) => set({ newMatchPet }),
  setPendingPersonalityType: (pendingPersonalityType) => set({ pendingPersonalityType }),
}));
