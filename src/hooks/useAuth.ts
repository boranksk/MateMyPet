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
        // Supabase call must not run inside this callback (auth lock deadlock);
        // defer it to the next tick — official supabase-js workaround.
        const userId = session.user.id;
        setTimeout(() => { loadProfile(userId); }, 0);
      } else {
        reset();
        setInitialized(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    let p = await getProfile(userId);
    if (!p) {
      // One retry: a transient network/auth-timing failure must not
      // misroute an existing user into the pet wizard.
      p = await getProfile(userId);
    }
    console.log('[auth] loadProfile', userId, '->', p ? `ok (is_admin=${p.is_admin})` : 'NULL');
    setProfile(p);
    setInitialized(true);
  };

  return { session, profile, isLoading, isInitialized };
};
