import React, { forwardRef } from 'react';
import { View, Text, StyleSheet, ImageBackground } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Pet } from '../../types/database';
import { PERSONALITY_TYPE_INFO } from '../../utils/personality';
import { calculateAge } from '../../utils/date';
import { colors } from '../../theme/colors';

interface Props {
  pet: Pet;
}

const CARD_SIZE = 360; // Rendered at 360px, exported at 3x → 1080px

// Rendered off-screen; caller captures with react-native-view-shot captureRef()
export const ShareableProfileCard = forwardRef<View, Props>(({ pet }, ref) => {
  const { years, months } = calculateAge(pet.dob);
  const ageLabel = years > 0 ? `${years} yaşında` : `${months} aylık`;
  const personalityInfo = pet.personality_type
    ? PERSONALITY_TYPE_INFO[pet.personality_type]
    : null;
  const displayTraits = pet.personality_tags.slice(0, 3);
  const bioText = pet.bio ? (pet.bio.length > 80 ? `${pet.bio.slice(0, 77)}...` : pet.bio) : null;

  return (
    <View ref={ref} style={styles.card} collapsable={false}>
      {/* Top 60%: hero photo with gradient */}
      <View style={styles.photoSection}>
        {pet.photos[0] ? (
          <Image
            source={{ uri: pet.photos[0] }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.photoPlaceholder]} />
        )}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.85)']}
          style={StyleSheet.absoluteFill}
        />

        {/* Pet name + age over photo */}
        <View style={styles.nameOverlay}>
          <Text style={styles.petName}>{pet.name}</Text>
          <Text style={styles.petAge}>{ageLabel}</Text>
          {pet.breed && <Text style={styles.petBreed}>{pet.breed}</Text>}
        </View>
      </View>

      {/* Bottom info section */}
      <View style={styles.infoSection}>
        {/* Personality type badge */}
        {personalityInfo && (
          <View style={styles.personalityRow}>
            <Text style={styles.personalityEmoji}>{personalityInfo.emoji}</Text>
            <View style={styles.personalityTextGroup}>
              <Text style={styles.personalityName} numberOfLines={1}>
                {personalityInfo.type}
              </Text>
            </View>
          </View>
        )}

        {/* Personality tags */}
        {displayTraits.length > 0 && (
          <View style={styles.tagsRow}>
            {displayTraits.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Bio */}
        {bioText && <Text style={styles.bio} numberOfLines={2}>{bioText}</Text>}

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerLeft}>
            <Text style={styles.pawLogo}>🐾</Text>
            <Text style={styles.appName}>MateMyPet</Text>
          </View>
          <Text style={styles.appUrl}>matemypet.app/p/{pet.id.slice(0, 8)}</Text>
        </View>
      </View>
    </View>
  );
});

ShareableProfileCard.displayName = 'ShareableProfileCard';

const styles = StyleSheet.create({
  card: {
    width: CARD_SIZE,
    height: CARD_SIZE,
    backgroundColor: colors.card,
    borderRadius: 0, // Square for Instagram
    overflow: 'hidden',
  },
  photoSection: {
    height: CARD_SIZE * 0.6,
    position: 'relative',
    justifyContent: 'flex-end',
  },
  photoPlaceholder: { backgroundColor: colors.inputBg },
  nameOverlay: {
    padding: 14,
    gap: 2,
  },
  petName: { fontSize: 28, fontWeight: '900', color: colors.white },
  petAge: { fontSize: 18, fontWeight: '600', color: 'rgba(255,255,255,0.85)' },
  petBreed: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  infoSection: {
    flex: 1,
    padding: 14,
    gap: 8,
    justifyContent: 'space-between',
  },
  personalityRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  personalityEmoji: { fontSize: 20 },
  personalityTextGroup: { flex: 1 },
  personalityName: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  tagsRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: `${colors.primary}15`,
    borderRadius: 20,
  },
  tagText: { fontSize: 11, color: colors.primary, fontWeight: '700' },
  bio: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  footerLeft: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pawLogo: { fontSize: 16 },
  appName: { fontSize: 13, fontWeight: '800', color: colors.primary },
  appUrl: { fontSize: 10, color: colors.textMuted },
});
