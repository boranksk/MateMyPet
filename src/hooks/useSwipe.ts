import { useCallback, useState } from 'react';
import { recordSwipe, getDailyLimits, incrementSwipeCount } from '../api/swipes';
import { usePetStore } from '../store/petStore';
import { useMatchStore } from '../store/matchStore';
import { useAuthStore } from '../store/authStore';
import { SwipeDirection } from '../types/database';

const FREE_SWIPE_LIMIT = 10;
const FREE_SUPERLIKE_LIMIT = 3;

export const useSwipe = () => {
  const { activePet, removeDiscoverPet } = usePetStore();
  const { addMatch } = useMatchStore();
  const { profile } = useAuthStore();
  const [swipesUsed, setSwipesUsed] = useState(0);
  const [superlikesUsed, setSuperlikesUsed] = useState(0);
  const [isLimitReached, setIsLimitReached] = useState(false);

  const checkLimits = useCallback(async () => {
    if (!activePet || profile?.is_premium) return;
    const limits = await getDailyLimits(activePet.id);
    if (!limits) return;
    setSwipesUsed(limits.swipes_used);
    setSuperlikesUsed(limits.superlikes_used);
    setIsLimitReached(limits.swipes_used >= FREE_SWIPE_LIMIT);
  }, [activePet, profile]);

  const swipe = useCallback(
    async (swipedPetId: string, direction: SwipeDirection): Promise<boolean> => {
      if (!activePet) return false;

      if (!profile?.is_premium) {
        if (swipesUsed >= FREE_SWIPE_LIMIT) {
          setIsLimitReached(true);
          return false;
        }
        if (direction === 'superlike' && superlikesUsed >= FREE_SUPERLIKE_LIMIT) {
          return false;
        }
      }

      removeDiscoverPet(swipedPetId);

      const match = await recordSwipe(activePet.id, swipedPetId, direction);
      await incrementSwipeCount(activePet.id, direction === 'superlike');

      setSwipesUsed((prev) => prev + 1);
      if (direction === 'superlike') setSuperlikesUsed((prev) => prev + 1);

      if (match) {
        addMatch(match);
        return true;
      }
      return false;
    },
    [activePet, profile, swipesUsed, superlikesUsed]
  );

  return { swipe, checkLimits, swipesUsed, superlikesUsed, isLimitReached };
};
