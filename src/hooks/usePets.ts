import { useCallback } from 'react';
import { getMyPets, getDiscoverPets } from '../api/pets';
import { usePetStore } from '../store/petStore';
import { useAuthStore } from '../store/authStore';

export const usePets = () => {
  const { supabaseUser } = useAuthStore();
  const { activePet, myPets, discoverPets, filters, setActivePet, setMyPets, setDiscoverPets } =
    usePetStore();

  const loadMyPets = useCallback(async () => {
    if (!supabaseUser) return;
    const pets = await getMyPets(supabaseUser.id);
    setMyPets(pets);
    if (pets.length > 0 && !activePet) {
      setActivePet(pets[0]);
    }
  }, [supabaseUser, activePet]);

  const loadDiscoverPets = useCallback(async () => {
    if (!activePet || !supabaseUser) return;
    const pets = await getDiscoverPets(activePet.id, supabaseUser.id, filters);
    setDiscoverPets(pets);
  }, [activePet, supabaseUser, filters]);

  return { activePet, myPets, discoverPets, loadMyPets, loadDiscoverPets, setActivePet };
};
