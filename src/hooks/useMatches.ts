import { useCallback } from 'react';
import { getMatches } from '../api/messages';
import { useMatchStore } from '../store/matchStore';
import { usePetStore } from '../store/petStore';
import { useAuthStore } from '../store/authStore';

export const useMatches = () => {
  const { matches, setMatches } = useMatchStore();
  const { myPets } = usePetStore();
  const supabaseUser = useAuthStore((s) => s.supabaseUser);

  const loadMatches = useCallback(async () => {
    const petIds = myPets.map((p) => p.id);
    const data = await getMatches(petIds, supabaseUser?.id);
    setMatches(data);
  }, [myPets, supabaseUser]);

  return { matches, loadMatches };
};
