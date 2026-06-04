import { create } from 'zustand';

interface UIState {
  isFiltersOpen: boolean;
  isMeetupModalOpen: boolean;
  newMatchPet: { name: string; photo: string } | null;
  setFiltersOpen: (open: boolean) => void;
  setMeetupModalOpen: (open: boolean) => void;
  showNewMatch: (pet: { name: string; photo: string } | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isFiltersOpen: false,
  isMeetupModalOpen: false,
  newMatchPet: null,
  setFiltersOpen: (isFiltersOpen) => set({ isFiltersOpen }),
  setMeetupModalOpen: (isMeetupModalOpen) => set({ isMeetupModalOpen }),
  showNewMatch: (newMatchPet) => set({ newMatchPet }),
}));
