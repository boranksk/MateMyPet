import { useEffect } from 'react';
import { supabase } from '../api/supabase';
import { getProfile, createProfile } from '../api/auth';
import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { session, profile, isLoading, isInitialized, setSession, setProfile, setLoading, setInitialized, reset } =
    useAuthStore();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        setInitialized(true);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        reset();
        setInitialized(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    const p = await getProfile(userId);
    setProfile(p);
    setInitialized(true);
  };

  return { session, profile, isLoading, isInitialized };
};
