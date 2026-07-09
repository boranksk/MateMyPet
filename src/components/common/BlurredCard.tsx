import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Lock } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';

interface Props {
  children: React.ReactNode;
  onUnlock: () => void;
  label?: string;
}

// Shows content blurred with a lock overlay. Tapping calls onUnlock (typically showPaywall).
export const BlurredCard: React.FC<Props> = ({ children, onUnlock, label }) => {
  const { t } = useTranslation();

  return (
    <View style={styles.wrapper}>
      <View style={styles.blurOverlay} pointerEvents="none">
        {children}
      </View>
      <TouchableOpacity
        style={styles.lockOverlay}
        onPress={onUnlock}
        accessibilityLabel={label ?? t('premium.unlockWithPremium')}
        accessibilityRole="button"
      >
        <View style={styles.lockBadge}>
          <Lock size={22} color={colors.white} />
          <Text style={styles.lockText}>{label ?? t('premium.unlockWithPremium')}</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { position: 'relative' },
  blurOverlay: { opacity: 0.12 },
  lockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.08)',
    borderRadius: radius.md,
  },
  lockBadge: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 6,
  },
  lockText: { fontSize: rs(13), fontWeight: '700', color: colors.white },
});
