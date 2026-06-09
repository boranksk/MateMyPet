import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { ContestEntry } from '../../types/database';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

interface Props {
  entries: ContestEntry[];
}

const MEDALS = ['🥇', '🥈', '🥉'];
const MEDAL_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];

export const Leaderboard: React.FC<Props> = ({ entries }) => {
  const { t } = useTranslation();
  const top = entries.slice(0, 3);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('contests.leaderboard')}</Text>
      {top.map((entry, i) => {
        const pet = (entry as ContestEntry & { pet?: { name: string; photos: string[] } }).pet;
        return (
          <View key={entry.id} style={styles.row}>
            <Text style={[styles.medal, { color: MEDAL_COLORS[i] }]}>{MEDALS[i]}</Text>
            {pet?.photos?.[0] ? (
              <Image source={{ uri: pet.photos[0] }} style={styles.avatar} contentFit="cover" accessibilityLabel={pet.name} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]} />
            )}
            <View style={styles.info}>
              <Text style={styles.petName}>{pet?.name ?? '—'}</Text>
              {entry.caption ? <Text style={styles.caption} numberOfLines={1}>{entry.caption}</Text> : null}
            </View>
            <View style={styles.votesBox}>
              <Text style={styles.votesNum}>{entry.votes_count}</Text>
              <Text style={styles.votesLabel}>{t('contests.votes')}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: 16,
    gap: 12,
    ...shadow.soft,
  },
  title: { fontSize: rs(16), fontWeight: '800', color: colors.textPrimary },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  medal: { fontSize: rs(24), width: 32, textAlign: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  avatarPlaceholder: { backgroundColor: colors.inputBg },
  info: { flex: 1, gap: 2 },
  petName: { fontSize: rs(15), fontWeight: '700', color: colors.textPrimary },
  caption: { fontSize: rs(12), color: colors.textSecondary },
  votesBox: { alignItems: 'center' },
  votesNum: { fontSize: rs(18), fontWeight: '800', color: colors.primary },
  votesLabel: { fontSize: rs(10), color: colors.textMuted },
});
