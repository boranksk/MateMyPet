import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Heart } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';

interface Props {
  votes: number;
  hasVoted: boolean;
  canVote: boolean;
  onVote: () => void;
  compact?: boolean;
}

export const VoteButton: React.FC<Props> = ({ votes, hasVoted, canVote, onVote, compact }) => {
  const { t } = useTranslation();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    if (!canVote) return;
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 1.35, duration: 120, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
    onVote();
  };

  if (compact) {
    return (
      <TouchableOpacity
        style={[styles.compactBtn, hasVoted && styles.compactBtnVoted]}
        onPress={handlePress}
        disabled={!canVote}
        accessibilityLabel={t('contests.vote')}
        accessibilityRole="button"
      >
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Heart size={14} color={hasVoted ? colors.white : colors.primary} fill={hasVoted ? colors.white : 'none'} />
        </Animated.View>
        <Text style={[styles.compactCount, hasVoted && styles.compactCountVoted]}>{votes}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.fullBtn, hasVoted && styles.fullBtnVoted]}
      onPress={handlePress}
      disabled={!canVote}
      accessibilityLabel={hasVoted ? t('contests.voted') : t('contests.vote')}
      accessibilityRole="button"
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Heart size={20} color={hasVoted ? colors.white : colors.primary} fill={hasVoted ? colors.white : 'none'} />
      </Animated.View>
      <Text style={[styles.fullBtnText, hasVoted && styles.fullBtnTextVoted]}>
        {hasVoted ? t('contests.voted') : t('contests.vote')}
      </Text>
      <Text style={[styles.voteCount, hasVoted && styles.voteCountVoted]}>{votes}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  compactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: `${colors.primary}12`,
    borderRadius: radius.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  compactBtnVoted: { backgroundColor: colors.primary },
  compactCount: { fontSize: rs(11), fontWeight: '700', color: colors.primary },
  compactCountVoted: { color: colors.white },
  fullBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: `${colors.primary}12`,
    borderRadius: radius.lg,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderWidth: 1.5,
    borderColor: `${colors.primary}30`,
  },
  fullBtnVoted: { backgroundColor: colors.primary, borderColor: colors.primary },
  fullBtnText: { fontSize: rs(15), fontWeight: '700', color: colors.primary },
  fullBtnTextVoted: { color: colors.white },
  voteCount: { fontSize: rs(15), fontWeight: '800', color: colors.primary },
  voteCountVoted: { color: colors.white },
});
