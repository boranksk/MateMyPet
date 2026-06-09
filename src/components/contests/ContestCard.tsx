import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Contest } from '../../types/database';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';
import i18n from '../../i18n';

interface Props {
  contest: Contest;
  onPress: () => void;
}

const STATUS_COLORS: Record<Contest['status'], string> = {
  upcoming: '#6C63FF',
  submissions: colors.secondary,
  voting: colors.primary,
  ended: colors.textMuted,
};

const STATUS_LABELS: Record<Contest['status'], string> = {
  upcoming: 'contests.upcoming',
  submissions: 'contests.submissions',
  voting: 'contests.voting',
  ended: 'contests.ended',
};

export const ContestCard: React.FC<Props> = ({ contest, onPress }) => {
  const { t } = useTranslation();
  const isRtl = i18n.language === 'ar';
  const title = i18n.language === 'tr' ? contest.title_tr : contest.title_en;
  const statusColor = STATUS_COLORS[contest.status];

  const votingEnd = new Date(contest.voting_end).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
  });

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      accessibilityLabel={title}
      accessibilityRole="button"
      activeOpacity={0.88}
    >
      <View style={styles.emojiContainer}>
        <Text style={styles.emoji}>{contest.theme_emoji}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        <Text style={styles.dates}>{t('contests.votingEnds')} {votingEnd}</Text>
      </View>

      <View style={[styles.statusBadge, { backgroundColor: `${statusColor}18` }]}>
        <Text style={[styles.statusText, { color: statusColor }]}>
          {t(STATUS_LABELS[contest.status])}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: 16,
    ...shadow.soft,
  },
  emojiContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: rs(28) },
  info: { flex: 1, gap: 4 },
  title: { fontSize: rs(15), fontWeight: '700', color: colors.textPrimary },
  dates: { fontSize: rs(12), color: colors.textSecondary },
  statusBadge: { borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: rs(11), fontWeight: '700' },
});
