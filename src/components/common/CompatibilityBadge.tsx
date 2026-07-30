import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Heart } from 'lucide-react-native';
import { Pet } from '../../types/database';
import { calculateCompatibility, getCompatibilityColor } from '../../utils/compatibility';
import { usePetStore } from '../../store/petStore';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';

interface Props {
  targetPet: Pet;
  distanceKm?: number | null;
  onPress?: () => void;
}

export const CompatibilityBadge: React.FC<Props> = ({
  targetPet,
  distanceKm = null,
  onPress,
}) => {
  const { t } = useTranslation();
  const activePet = usePetStore((s) => s.activePet);

  if (!activePet || activePet.id === targetPet.id) return null;

  const { total, isSameSpecies } = calculateCompatibility(activePet, targetPet, distanceKm);
  if (!isSameSpecies) return null;

  const color = getCompatibilityColor(total);

  return (
    <TouchableOpacity
      style={styles.pill}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
      accessibilityLabel={`${total}% ${t('compatibility.score')}`}
      accessibilityRole={onPress ? 'button' : 'text'}
    >
      <Heart size={rs(13)} color={color} fill={color} strokeWidth={0} />
      <Text style={styles.text}>{total}% {t('compatibility.score')}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.card,
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  text: { fontSize: rs(12), fontWeight: '700', color: colors.textPrimary },
});
