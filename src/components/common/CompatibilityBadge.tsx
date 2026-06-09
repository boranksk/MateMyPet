import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Pet } from '../../types/database';
import { calculateCompatibility, getCompatibilityColor } from '../../utils/compatibility';
import { usePetStore } from '../../store/petStore';
import { rs } from '../../hooks/useResponsive';

interface Props {
  targetPet: Pet;
  distanceKm?: number | null;
  onPress?: () => void;
  /** Outer diameter in px (default 52) */
  size?: number;
}

export const CompatibilityBadge: React.FC<Props> = ({
  targetPet,
  distanceKm = null,
  onPress,
  size = 52,
}) => {
  const activePet = usePetStore((s) => s.activePet);

  if (!activePet || activePet.id === targetPet.id) return null;

  const { total, isSameSpecies } = calculateCompatibility(activePet, targetPet, distanceKm);
  if (!isSameSpecies) return null;

  const color = getCompatibilityColor(total);
  const strokeWidth = 4;
  const r = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * r;
  const strokeDashoffset = circumference * (1 - total / 100);
  const cx = size / 2;
  const cy = size / 2;

  return (
    <TouchableOpacity
      style={[styles.container, { width: size, height: size }]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
      accessibilityLabel={`${total}% uyumluluk`}
      accessibilityRole={onPress ? 'button' : 'text'}
    >
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        {/* Background fill */}
        <Circle
          cx={cx}
          cy={cy}
          r={r}
          fill="rgba(0,0,0,0.45)"
        />
        {/* Track */}
        <Circle
          cx={cx}
          cy={cy}
          r={r}
          stroke="rgba(255,255,255,0.25)"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress arc — starts at top (-90°) */}
        <Circle
          cx={cx}
          cy={cy}
          r={r}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90, ${cx}, ${cy})`}
        />
      </Svg>

      <Text style={[styles.text, { color, fontSize: rs(total === 100 ? 10 : 12) }]}>
        {total}%
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
