import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PersonalityType } from '../../types/database';
import { PERSONALITY_TYPE_INFO } from '../../utils/personality';
import { rs } from '../../hooks/useResponsive';

interface Props {
  personalityType: PersonalityType;
  /** 'small' (card overlay) | 'medium' (profile list row) */
  size?: 'small' | 'medium';
}

export const PersonalityBadge: React.FC<Props> = ({
  personalityType,
  size = 'small',
}) => {
  const info = PERSONALITY_TYPE_INFO[personalityType];

  return (
    <View style={[styles.badge, size === 'medium' && styles.badgeMedium]}>
      <Text style={size === 'medium' ? styles.emojiMedium : styles.emojiSmall}>
        {info.emoji}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeMedium: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,107,107,0.12)',
  },
  emojiSmall: { fontSize: rs(14) },
  emojiMedium: { fontSize: rs(18) },
});
