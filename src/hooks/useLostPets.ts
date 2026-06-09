import { useState, useCallback } from 'react';
import { LostPet } from '../types/database';
import { getLostPets } from '../api/lostPets';

export const useLostPets = (species?: string) => {
  const [lostPets, setLostPets] = useState<LostPet[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getLostPets(species);
      setLostPets(data);
    } catch {
      setError('lostPet.loadError');
    } finally {
      setLoading(false);
    }
  }, [species]);

  return { lostPets, loading, error, load };
};
