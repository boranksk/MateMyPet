import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'success' | 'verified' | 'premium' | 'danger' | 'warning';
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'primary' }) => (
  <View style={[styles.badge, styles[variant]]}>
    <Text style={[styles.text, styles[`${variant}Text` as keyof typeof styles]]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start' },
  primary: { backgroundColor: `${colors.primary}20` },
  secondary: { backgroundColor: `${colors.secondary}20` },
  success: { backgroundColor: `${colors.success}20` },
  verified: { backgroundColor: `${colors.secondary}30` },
  premium: { backgroundColor: '#FFD70030' },
  danger: { backgroundColor: `${colors.danger}20` },
  warning: { backgroundColor: '#FFA50020' },
  text: { fontSize: rs(12), fontWeight: '600' },
  primaryText: { color: colors.primary },
  secondaryText: { color: colors.secondary },
  successText: { color: colors.success },
  verifiedText: { color: colors.secondary },
  premiumText: { color: '#B8860B' },
  dangerText: { color: colors.danger },
  warningText: { color: '#FF8C00' },
});
