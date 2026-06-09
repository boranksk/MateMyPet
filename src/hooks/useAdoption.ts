import { useState, useCallback } from 'react';
import { AdoptionListing } from '../types/database';
import { getAdoptionListings } from '../api/adoption';

export const useAdoption = (species?: string) => {
  const [listings, setListings] = useState<AdoptionListing[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdoptionListings(species);
      setListings(data);
    } catch {
      setError('adoption.loadError');
    } finally {
      setLoading(false);
    }
  }, [species]);

  return { listings, loading, error, load };
};
