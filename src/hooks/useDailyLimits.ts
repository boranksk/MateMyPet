import { useState, useEffect } from 'react';
import { getDailyLimits } from '../api/swipes';
import { usePetStore } from '../store/petStore';
import { useAuthStore } from '../store/authStore';

const FREE_SWIPE_LIMIT = 10;
const FREE_SUPERLIKE_LIMIT = 3;

export const useDailyLimits = () => {
  const { activePet } = usePetStore();
  const { profile } = useAuthStore();
  const [swipesUsed, setSwipesUsed] = useState(0);
  const [superlikesUsed, setSuperlikesUsed] = useState(0);

  useEffect(() => {
    if (!activePet) return;
    getDailyLimits(activePet.id).then((limits) => {
      if (limits) {
        setSwipesUsed(limits.swipes_used);
        setSuperlikesUsed(limits.superlikes_used);
      }
    });
  }, [activePet]);

  const isSwipeLimitReached = !profile?.is_premium && swipesUsed >= FREE_SWIPE_LIMIT;
  const isSuperlikeLimitReached = !profile?.is_premium && superlikesUsed >= FREE_SUPERLIKE_LIMIT;
  const swipesRemaining = profile?.is_premium ? Infinity : Math.max(0, FREE_SWIPE_LIMIT - swipesUsed);
  const superlikesRemaining = profile?.is_premium ? Infinity : Math.max(0, FREE_SUPERLIKE_LIMIT - superlikesUsed);

  return { swipesUsed, superlikesUsed, isSwipeLimitReached, isSuperlikeLimitReached, swipesRemaining, superlikesRemaining };
};
