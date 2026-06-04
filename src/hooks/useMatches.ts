import { useCallback } from 'react';
import { getMatches } from '../api/messages';
import { useMatchStore } from '../store/matchStore';
import { usePetStore } from '../store/petStore';

export const useMatches = () => {
  const { matches, setMatches } = useMatchStore();
  const { myPets } = usePetStore();

  const loadMatches = useCallback(async () => {
    const petIds = myPets.map((p) => p.id);
    const data = await getMatches(petIds);
    setMatches(data);
  }, [myPets]);

  return { matches, loadMatches };
};
