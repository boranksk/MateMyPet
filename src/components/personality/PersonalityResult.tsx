import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { PersonalityType } from '../../types/database';
import { PERSONALITY_TYPE_INFO, getTraits } from '../../utils/personality';
import { sharePersonalityResult } from '../../utils/share';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';
import { Button } from '../common/Button';

interface Props {
  petName: string;
  result: PersonalityType;
  onRetake?: () => void;
  onDone: () => void;
}

export const PersonalityResult: React.FC<Props> = ({
  petName,
  result,
  onRetake,
  onDone,
}) => {
  const { t } = useTranslation();
  const info = PERSONALITY_TYPE_INFO[result];
  const typeName = t(info.nameKey);
  const desc = t(info.descKey);
  const traits = getTraits(t(info.traitsKey));

  const handleShare = () => {
    sharePersonalityResult(petName, result, t).catch(() => {});
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Confetti-style emoji burst */}
      <Text style={styles.confetti}>🎉</Text>

      <Text style={styles.resultLabel}>{t('personality.result')}</Text>

      {/* Personality type card */}
      <View style={styles.typeCard}>
        <Text style={styles.bigEmoji}>{info.emoji}</Text>
        <Text style={styles.typeName}>{typeName}</Text>
        <Text style={styles.typeDesc}>{desc}</Text>
      </View>

      {/* Traits */}
      <View style={styles.traitsSection}>
        <Text style={styles.traitsLabel}>{t('personality.traitLabel')}</Text>
        {traits.map((trait, i) => (
          <View key={i} style={styles.traitRow}>
            <Text style={styles.traitBullet}>✨</Text>
            <Text style={styles.traitText}>{trait}</Text>
          </View>
        ))}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.shareBtn}
          onPress={handleShare}
          accessibilityLabel={t('personality.shareResult')}
          accessibilityRole="button"
        >
          <Text style={styles.shareBtnText}>📤 {t('personality.shareResult')}</Text>
        </TouchableOpacity>

        {onRetake && (
          <Button
            label={t('personality.retakeTest')}
            onPress={onRetake}
            variant="outline"
          />
        )}

        <Button label={t('common.done')} onPress={onDone} variant="primary" />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
    gap: 20,
  },
  confetti: { fontSize: rs(40) },
  resultLabel: {
    fontSize: rs(16),
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  typeCard: {
    width: '100%',
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    ...shadow.medium,
  },
  bigEmoji: { fontSize: rs(64) },
  typeName: {
    fontSize: rs(24),
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  typeDesc: {
    fontSize: rs(15),
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: rs(22),
  },
  traitsSection: { width: '100%', gap: 10 },
  traitsLabel: {
    fontSize: rs(14),
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  traitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
    ...shadow.soft,
  },
  traitBullet: { fontSize: rs(15), marginTop: 1 },
  traitText: {
    flex: 1,
    fontSize: rs(15),
    color: colors.textPrimary,
    fontWeight: '500',
    lineHeight: rs(22),
  },
  actions: { width: '100%', gap: 12, marginTop: 8 },
  shareBtn: {
    backgroundColor: `${colors.secondary}15`,
    borderRadius: radius.md,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: `${colors.secondary}40`,
  },
  shareBtnText: {
    fontSize: rs(15),
    fontWeight: '700',
    color: colors.secondary,
  },
});
