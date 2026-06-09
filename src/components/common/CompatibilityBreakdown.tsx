import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { Pet } from '../../types/database';
import {
  CompatibilityBreakdownResult,
  calculateCompatibility,
  getCompatibilityColor,
  getCompatibilityLabel,
} from '../../utils/compatibility';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';

interface Props {
  pet1: Pet;
  pet2: Pet;
  distanceKm?: number | null;
}

interface FactorConfig {
  key: keyof CompatibilityBreakdownResult;
  i18nKey: string;
}

const FACTORS: FactorConfig[] = [
  { key: 'breed', i18nKey: 'compatibility.breed' },
  { key: 'age', i18nKey: 'compatibility.age' },
  { key: 'size', i18nKey: 'compatibility.size' },
  { key: 'health', i18nKey: 'compatibility.health' },
  { key: 'personality', i18nKey: 'compatibility.personality' },
  { key: 'distance', i18nKey: 'compatibility.distance' },
];

const RING_SIZE = 96;
const RING_STROKE = 7;
const RING_R = (RING_SIZE - RING_STROKE * 2) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_R;

export const CompatibilityBreakdown: React.FC<Props> = ({
  pet1,
  pet2,
  distanceKm = null,
}) => {
  const { t } = useTranslation();
  const result = calculateCompatibility(pet1, pet2, distanceKm);

  if (!result.isSameSpecies) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>{t('compatibility.breakdownTitle')}</Text>
        <View style={styles.mismatchBox}>
          <Text style={styles.mismatchText}>{t('compatibility.speciesMismatch')}</Text>
        </View>
      </View>
    );
  }

  const totalColor = getCompatibilityColor(result.total);
  const label = getCompatibilityLabel(result.total, t);
  const ringOffset = RING_CIRCUMFERENCE * (1 - result.total / 100);
  const cx = RING_SIZE / 2;
  const cy = RING_SIZE / 2;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('compatibility.breakdownTitle')}</Text>

      {/* Overall score ring */}
      <View style={styles.ringRow}>
        <View style={styles.ringWrapper}>
          <Svg width={RING_SIZE} height={RING_SIZE}>
            <Circle
              cx={cx} cy={cy} r={RING_R}
              stroke={colors.inputBg}
              strokeWidth={RING_STROKE}
              fill="transparent"
            />
            <Circle
              cx={cx} cy={cy} r={RING_R}
              stroke={totalColor}
              strokeWidth={RING_STROKE}
              fill="transparent"
              strokeDasharray={`${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
              transform={`rotate(-90, ${cx}, ${cy})`}
            />
          </Svg>
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <View style={styles.ringCenter}>
              <Text style={[styles.ringScore, { color: totalColor }]}>{result.total}%</Text>
              <Text style={[styles.ringLabel, { color: totalColor }]} numberOfLines={2}>
                {label}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Factor bars */}
      {FACTORS.map(({ key, i18nKey }) => {
        const score = result.breakdown[key];
        const barColor = getCompatibilityColor(score);
        return (
          <View key={key} style={styles.factorRow}>
            <Text style={styles.factorLabel}>{t(i18nKey)}</Text>
            <View style={styles.barTrack}>
              <View
                style={[styles.barFill, { width: `${score}%`, backgroundColor: barColor }]}
              />
            </View>
            <Text style={[styles.factorScore, { color: barColor }]}>{score}</Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 12 },
  title: { fontSize: rs(16), fontWeight: '700', color: colors.textPrimary },
  mismatchBox: {
    padding: 16,
    backgroundColor: `${colors.danger}10`,
    borderRadius: radius.md,
  },
  mismatchText: { fontSize: rs(14), color: colors.danger, textAlign: 'center' },
  ringRow: { alignItems: 'center', paddingVertical: 4 },
  ringWrapper: { width: RING_SIZE, height: RING_SIZE },
  ringCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  ringScore: { fontSize: rs(22), fontWeight: '800', textAlign: 'center' },
  ringLabel: { fontSize: rs(10), fontWeight: '600', textAlign: 'center', marginTop: 2 },
  factorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  factorLabel: {
    width: 76,
    fontSize: rs(12),
    color: colors.textSecondary,
    fontWeight: '500',
  },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.inputBg,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 4 },
  factorScore: { width: 28, fontSize: rs(12), fontWeight: '700', textAlign: 'right' },
});
