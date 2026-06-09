import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Lock } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { usePremium } from '../../hooks/usePremium';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';

interface Props {
  featureKey: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

// Renders children if premium; otherwise renders a locked placeholder with paywall CTA.
export const PremiumGate: React.FC<Props> = ({ featureKey, children, fallback }) => {
  const { t } = useTranslation();
  const { isPremium, showPaywall } = usePremium();

  if (isPremium) return <>{children}</>;

  if (fallback) return <>{fallback}</>;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => showPaywall(featureKey)}
      accessibilityLabel={t('premium.locked')}
      accessibilityRole="button"
    >
      <Lock size={20} color={colors.primary} />
      <Text style={styles.text}>{t('premium.unlockWithPremium')}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: `${colors.primary}10`,
    borderRadius: radius.md,
    padding: 14,
    borderWidth: 1.5,
    borderColor: `${colors.primary}30`,
    borderStyle: 'dashed',
  },
  text: { fontSize: rs(14), fontWeight: '600', color: colors.primary },
});
