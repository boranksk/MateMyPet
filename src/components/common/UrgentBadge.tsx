import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Zap } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';

interface Props {
  size?: 'small' | 'large';
}

export const UrgentBadge: React.FC<Props> = ({ size = 'small' }) => {
  const { t } = useTranslation();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const isLarge = size === 'large';

  return (
    <Animated.View style={[styles.badge, isLarge && styles.badgeLarge, { transform: [{ scale: pulseAnim }] }]}>
      <Zap size={rs(isLarge ? 15 : 11)} color={colors.white} fill={colors.white} strokeWidth={2} />
      <Text style={[styles.text, isLarge && styles.textLarge]}>{t('urgent.badge')}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FF4500',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  badgeLarge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, gap: 5 },
  text: { fontSize: rs(10), fontWeight: '800', color: colors.white, letterSpacing: 0.5 },
  textLarge: { fontSize: rs(14) },
});
