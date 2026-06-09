import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/app';
import { usePremiumStore } from '../store/premiumStore';
import { useAuthStore } from '../store/authStore';

export const usePremium = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isPremium, tier } = usePremiumStore();
  const { profile } = useAuthStore();

  // Sync premium status from auth profile
  const resolvedIsPremium = isPremium || (profile?.is_premium ?? false);

  const showPaywall = useCallback(
    (featureKey?: string) => {
      navigation.navigate('Paywall', { featureKey });
    },
    [navigation]
  );

  const requirePremium = useCallback(
    (featureKey: string, onGranted: () => void) => {
      if (resolvedIsPremium) {
        onGranted();
      } else {
        showPaywall(featureKey);
      }
    },
    [resolvedIsPremium, showPaywall]
  );

  return { isPremium: resolvedIsPremium, tier, showPaywall, requirePremium };
};
