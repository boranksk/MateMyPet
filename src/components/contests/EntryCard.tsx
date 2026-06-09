import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { ContestEntry } from '../../types/database';
import { VoteButton } from './VoteButton';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - 48) / 2;

interface Props {
  entry: ContestEntry;
  hasVoted: boolean;
  canVote: boolean;
  rank?: number;
  onVote: () => void;
  onPress: () => void;
}

const RANK_MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };

export const EntryCard: React.FC<Props> = ({ entry, hasVoted, canVote, rank, onVote, onPress }) => {
  const pet = (entry as ContestEntry & { pet?: { name: string } }).pet;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      accessibilityLabel={pet?.name ?? 'Entry'}
      accessibilityRole="button"
      activeOpacity={0.9}
    >
      <Image
        source={{ uri: entry.photo_url }}
        style={styles.photo}
        contentFit="cover"
        accessibilityLabel={pet?.name ?? 'Entry'}
      />

      {rank !== undefined && rank <= 3 && (
        <Text style={styles.rankMedal}>{RANK_MEDALS[rank] ?? ''}</Text>
      )}

      <View style={styles.footer}>
        {pet && <Text style={styles.petName} numberOfLines={1}>{pet.name}</Text>}
        <VoteButton votes={entry.votes_count} hasVoted={hasVoted} canVote={canVote} onVote={onVote} compact />
      </View>

      {entry.caption ? (
        <Text style={styles.caption} numberOfLines={2}>{entry.caption}</Text>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_SIZE,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow.soft,
  },
  photo: { width: '100%', height: CARD_SIZE },
  rankMedal: { position: 'absolute', top: 8, left: 8, fontSize: rs(22) },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 8,
    gap: 4,
  },
  petName: { flex: 1, fontSize: rs(13), fontWeight: '700', color: colors.textPrimary },
  caption: { fontSize: rs(11), color: colors.textSecondary, paddingHorizontal: 8, paddingBottom: 8 },
});
