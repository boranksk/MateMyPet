import { create } from 'zustand';

export type PremiumTier = 'none' | 'premium' | 'breeder_pro';

interface PremiumState {
  isPremium: boolean;
  tier: PremiumTier;
  setTier: (tier: PremiumTier) => void;
}

export const usePremiumStore = create<PremiumState>((set) => ({
  isPremium: false,
  tier: 'none',
  setTier: (tier) => set({ tier, isPremium: tier !== 'none' }),
}));
