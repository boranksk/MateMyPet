import { create } from 'zustand';
import { Pet } from '../types/database';
import { DEFAULT_FILTERS, SwipeFilters } from '../types/app';

interface PetState {
  activePet: Pet | null;
  myPets: Pet[];
  discoverPets: Pet[];
  filters: SwipeFilters;
  setActivePet: (pet: Pet | null) => void;
  setMyPets: (pets: Pet[]) => void;
  setDiscoverPets: (pets: Pet[]) => void;
  removeDiscoverPet: (petId: string) => void;
  setFilters: (filters: Partial<SwipeFilters>) => void;
  resetFilters: () => void;
}

export const usePetStore = create<PetState>((set) => ({
  activePet: null,
  myPets: [],
  discoverPets: [],
  filters: DEFAULT_FILTERS,
  setActivePet: (activePet) => set({ activePet }),
  setMyPets: (myPets) => set({ myPets }),
  setDiscoverPets: (discoverPets) => set({ discoverPets }),
  removeDiscoverPet: (petId) =>
    set((state) => ({
      discoverPets: state.discoverPets.filter((p) => p.id !== petId),
    })),
  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),
  resetFilters: () => set({ filters: DEFAULT_FILTERS }),
}));
