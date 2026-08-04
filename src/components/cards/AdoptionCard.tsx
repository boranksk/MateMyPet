import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { Home, MapPin, ImageOff } from 'lucide-react-native';
import { AdoptionListing } from '../../types/database';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 40;

interface Props {
  listing: AdoptionListing;
  onPress: () => void;
  onAdopt: () => void;
}

const ADOPTION_PRIMARY = '#6C63FF';
const ADOPTION_BG = '#F0EEFF';

export const AdoptionCard: React.FC<Props> = ({ listing, onPress, onAdopt }) => {
  const { t } = useTranslation();

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      accessibilityLabel={listing.pet_name}
      accessibilityRole="button"
      activeOpacity={0.92}
    >
      {listing.photos.length > 0 ? (
        <Image
          source={{ uri: listing.photos[0] }}
          style={styles.photo}
          contentFit="cover"
          accessibilityLabel={listing.pet_name}
        />
      ) : (
        <View style={[styles.photo, styles.photoPlaceholder]}>
          <ImageOff size={rs(28)} color={ADOPTION_PRIMARY} strokeWidth={1.5} />
        </View>
      )}

      <View style={styles.typeBadge}>
        <Home size={11} color={ADOPTION_PRIMARY} />
        <Text style={styles.typeBadgeText}>{t('adoption.badge')}</Text>
      </View>

      {listing.is_from_shelter && listing.shelter_name && (
        <View style={styles.shelterBadge}>
          <Home size={rs(11)} color={ADOPTION_PRIMARY} strokeWidth={2.25} />
          <Text style={styles.shelterText}>{listing.shelter_name}</Text>
        </View>
      )}

      <View style={styles.body}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{listing.pet_name}</Text>
          {listing.age_estimate && (
            <Text style={styles.meta}>{listing.age_estimate}</Text>
          )}
        </View>

        <View style={styles.tagRow}>
          {listing.species && (
            <View style={styles.tag}><Text style={styles.tagText}>{listing.species}</Text></View>
          )}
          {listing.breed && (
            <View style={styles.tag}><Text style={styles.tagText}>{listing.breed}</Text></View>
          )}
          {listing.city && (
            <View style={styles.tag}>
              <MapPin size={rs(11)} color={ADOPTION_PRIMARY} strokeWidth={2.25} />
              <Text style={styles.tagText}>{listing.city}</Text>
            </View>
          )}
        </View>

        {listing.description ? (
          <Text style={styles.description} numberOfLines={2}>{listing.description}</Text>
        ) : null}

        <TouchableOpacity
          style={styles.adoptBtn}
          onPress={onAdopt}
          accessibilityLabel={t('adoption.detailInfo')}
          accessibilityRole="button"
        >
          <Text style={styles.adoptBtnText}>{t('adoption.detailInfo')}</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow.soft,
    alignSelf: 'center',
    borderWidth: 1.5,
    borderColor: `${ADOPTION_PRIMARY}20`,
  },
  photo: { width: '100%', height: CARD_WIDTH * 0.55 },
  photoPlaceholder: { backgroundColor: ADOPTION_BG, alignItems: 'center', justifyContent: 'center' },
  typeBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: `${ADOPTION_PRIMARY}30`,
  },
  typeBadgeText: { fontSize: rs(11), fontWeight: '700', color: ADOPTION_PRIMARY },
  shelterBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: `${ADOPTION_PRIMARY}15`,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  shelterText: { fontSize: rs(10), fontWeight: '600', color: ADOPTION_PRIMARY },
  body: { padding: 14, gap: 8 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: rs(18), fontWeight: '800', color: colors.textPrimary, flex: 1 },
  meta: { fontSize: rs(13), color: colors.textSecondary },
  tagRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: ADOPTION_BG,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: { fontSize: rs(11), color: ADOPTION_PRIMARY, fontWeight: '600' },
  description: { fontSize: rs(13), color: colors.textSecondary, lineHeight: rs(18) },
  adoptBtn: {
    backgroundColor: ADOPTION_PRIMARY,
    borderRadius: radius.md,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  adoptBtnText: { fontSize: rs(15), fontWeight: '700', color: colors.white },
});
