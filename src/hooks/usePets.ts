import { useCallback } from 'react';
import { getMyPets, getDiscoverPets } from '../api/pets';
import { usePetStore } from '../store/petStore';
import { useAuthStore } from '../store/authStore';

export const usePets = () => {
  const { supabaseUser, profile } = useAuthStore();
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
    const myLocation = profile ? { lat: profile.lat, lng: profile.lng } : null;
    const pets = await getDiscoverPets(activePet, filters, myLocation);
    setDiscoverPets(pets);
  }, [activePet, supabaseUser, filters, profile]);

  return { activePet, myPets, discoverPets, loadMyPets, loadDiscoverPets, setActivePet };
};
