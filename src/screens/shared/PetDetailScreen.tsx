import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { useRoute, useNavigation } from '@react-navigation/native';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CheckCircle, ChevronLeft, Share2, MapPin, Heart } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { Pet } from '../../types/database';
import { getPetById } from '../../api/pets';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Badge } from '../../components/common/Badge';
import { PetAvatar } from '../../components/common/PetAvatar';
import { CompatibilityBreakdown } from '../../components/common/CompatibilityBreakdown';
import { ShareableProfileCard } from '../../components/cards/ShareableProfileCard';
import { captureAndShareCard } from '../../utils/shareProfile';
import { usePetStore } from '../../store/petStore';
import { useSwipe } from '../../hooks/useSwipe';
import { PERSONALITY_TYPE_INFO } from '../../utils/personality';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';
import { formatAge } from '../../utils/date';

type RouteType = RouteProp<RootStackParamList, 'PetDetail'>;
const { width } = Dimensions.get('window');

const GALLERY_GAP = 8;
const GALLERY_COLUMNS = 3;
const GALLERY_MAX_VISIBLE = 6;
const GALLERY_TILE = (width - 40 - GALLERY_GAP * (GALLERY_COLUMNS - 1)) / GALLERY_COLUMNS;

export const PetDetailScreen: React.FC = () => {
  const { t } = useTranslation();
  const route = useRoute<RouteType>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const activePet = usePetStore((s) => s.activePet);
  const { swipe } = useSwipe();
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);
  const [liking, setLiking] = useState(false);
  const shareCardRef = useRef<View>(null);

  useEffect(() => {
    getPetById(route.params.petId).then((p) => { setPet(p); setLoading(false); });
  }, [route.params.petId]);

  if (loading) return <LoadingSpinner fullscreen />;
  if (!pet) return <View style={styles.container}><Text>Bulunamadı</Text></View>;

  const age = formatAge(pet.dob, t);
  const isOtherPet = !!activePet && activePet.id !== pet.id;
  const galleryPhotos = pet.photos.slice(1);
  const visibleGallery = galleryPhotos.slice(0, GALLERY_MAX_VISIBLE);
  const extraCount = galleryPhotos.length - GALLERY_MAX_VISIBLE;

  const handleLike = async () => {
    if (liking) return;
    setLiking(true);
    const matched = await swipe(pet.id, 'like');
    setLiking(false);
    if (matched) {
      Alert.alert(t('discover.matchTitle'), t('discover.matchBody', { name: pet.name }));
    }
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: isOtherPet ? 12 : insets.bottom + 24 }}
      >
        <View>
          {pet.photos.length > 0 && (
            <Image source={{ uri: pet.photos[0] }} style={[styles.mainPhoto, { width }]} contentFit="cover" accessibilityLabel={pet.name} />
          )}
          <View style={styles.photoScrim} pointerEvents="none" />

          <View style={[styles.headerRow, { top: insets.top + 8 }]}>
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={() => navigation.goBack()}
              accessibilityLabel={t('common.back')}
              accessibilityRole="button"
            >
              <ChevronLeft size={22} color={colors.white} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={() => captureAndShareCard(shareCardRef, pet, t)}
              accessibilityLabel={t('share.profile')}
              accessibilityRole="button"
            >
              <Share2 size={18} color={colors.white} />
            </TouchableOpacity>
          </View>

          <View style={styles.photoCaption}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>{pet.name}, {age}</Text>
              {pet.is_verified && <CheckCircle size={18} color={colors.secondary} fill={colors.secondary} />}
            </View>
            <Text style={styles.breed} numberOfLines={1}>
              {[
                pet.breed ? t(`wizard.breeds.${pet.breed}`, { defaultValue: pet.breed }) : null,
                t(`wizard.${pet.gender}`),
              ]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          </View>
        </View>

        <View style={styles.sheet}>
          {isOtherPet && (
            <View style={styles.card}>
              <CompatibilityBreakdown pet1={activePet} pet2={pet} />
            </View>
          )}

          {(pet.personality_type || pet.personality_tags.length > 0) && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('petDetail.personality')}</Text>
              <View style={styles.tags}>
                {pet.personality_type && (
                  <View style={styles.typeTag}>
                    <Text style={styles.typeTagText}>
                      {PERSONALITY_TYPE_INFO[pet.personality_type].emoji} {t(PERSONALITY_TYPE_INFO[pet.personality_type].nameKey)}
                    </Text>
                  </View>
                )}
                {pet.personality_tags.map((tag) => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>{t(`wizard.${tag}`)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {pet.bio && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('petDetail.about')}</Text>
              <Text style={styles.bio}>{pet.bio}</Text>
            </View>
          )}

          {pet.owner && (
            <View style={[styles.card, styles.ownerCard]}>
              <PetAvatar uri={pet.owner.avatar_url} name={pet.owner.display_name ?? '?'} size={44} />
              <View style={styles.ownerInfo}>
                <Text style={styles.ownerLabel}>{t('petDetail.owner')}</Text>
                <Text style={styles.ownerName}>{pet.owner.display_name}</Text>
              </View>
              {pet.owner.city && (
                <View style={styles.ownerCity}>
                  <MapPin size={14} color={colors.textMuted} />
                  <Text style={styles.ownerCityText}>{pet.owner.city}</Text>
                </View>
              )}
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('petDetail.health')}</Text>
            <View style={styles.healthRow}>
              <View style={[styles.healthItem, (pet.vaccine_karma && pet.vaccine_losemi) ? styles.healthGood : styles.healthBad]}>
                <CheckCircle size={16} color={(pet.vaccine_karma && pet.vaccine_losemi) ? colors.success : colors.textMuted} />
                <Text style={styles.healthText}>{t('petDetail.coreVaccines')}</Text>
              </View>
              <View style={[styles.healthItem, pet.vaccine_kuduz ? styles.healthGood : styles.healthBad]}>
                <CheckCircle size={16} color={pet.vaccine_kuduz ? colors.success : colors.textMuted} />
                <Text style={styles.healthText}>{t('petDetail.rabiesVaccine')}</Text>
              </View>
              <View style={[styles.healthItem, pet.is_dewormed ? styles.healthGood : styles.healthBad]}>
                <CheckCircle size={16} color={pet.is_dewormed ? colors.success : colors.textMuted} />
                <Text style={styles.healthText}>{t('petDetail.dewormed')}</Text>
              </View>
            </View>
            {pet.is_neutered && (
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>{t('petDetail.status')}</Text>
                <Badge label={t('petDetail.neutered')} variant="warning" />
              </View>
            )}
          </View>

          {galleryPhotos.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('petDetail.gallery')}</Text>
              <View style={styles.gallery}>
                {visibleGallery.map((uri, i) => {
                  const isLast = i === visibleGallery.length - 1;
                  return (
                    <View key={uri + i} style={styles.galleryTile}>
                      <Image source={{ uri }} style={styles.galleryImage} contentFit="cover" accessibilityLabel={pet.name} />
                      {isLast && extraCount > 0 && (
                        <View style={[StyleSheet.absoluteFill, styles.galleryMoreOverlay]}>
                          <Text style={styles.galleryMoreText}>+{extraCount}</Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* Puppy Preview button — same-species pairs only */}
          {isOtherPet && activePet!.species === pet.species && (
            <TouchableOpacity
              style={styles.puppyBtn}
              onPress={() =>
                navigation.navigate('PuppyPreview', {
                  pet1Id: activePet!.id,
                  pet2Id: pet.id,
                })
              }
              accessibilityLabel={t('puppyPreview.button')}
              accessibilityRole="button"
            >
              <Text style={styles.puppyBtnText}>{t('puppyPreview.button')}</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {isOtherPet && (
        <View style={[styles.ctaBar, { paddingBottom: insets.bottom + 12 }]}>
          <TouchableOpacity
            style={styles.likeBtn}
            onPress={handleLike}
            disabled={liking}
            accessibilityLabel={t('petDetail.like')}
            accessibilityRole="button"
          >
            <Heart size={20} color={colors.white} fill={colors.white} />
            <Text style={styles.likeBtnText}>{t('petDetail.like')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Off-screen card used for capture — invisible to user */}
      <View style={styles.offscreen} pointerEvents="none">
        <ShareableProfileCard ref={shareCardRef} pet={pet} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  mainPhoto: { height: width * 1.1 },
  photoScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '45%',
    backgroundColor: colors.gradientEnd,
  },
  headerRow: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoCaption: { position: 'absolute', left: 20, right: 20, bottom: 20, gap: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: rs(26), fontWeight: '800', color: colors.white },
  breed: { fontSize: rs(14), color: 'rgba(255,255,255,0.85)' },
  sheet: {
    marginTop: -20,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: 20,
    gap: 20,
  },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, ...shadow.soft },
  section: { gap: 10 },
  sectionTitle: { fontSize: rs(16), fontWeight: '700', color: colors.textPrimary },
  bio: { fontSize: rs(15), color: colors.textSecondary, lineHeight: rs(22) },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.full, backgroundColor: `${colors.primary}15` },
  tagText: { fontSize: rs(13), color: colors.primary, fontWeight: '600' },
  typeTag: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.full, backgroundColor: `${colors.secondary}20` },
  typeTagText: { fontSize: rs(13), color: colors.secondaryDark, fontWeight: '700' },
  ownerCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ownerInfo: { flex: 1 },
  ownerLabel: { fontSize: rs(12), color: colors.textMuted },
  ownerName: { fontSize: rs(15), fontWeight: '700', color: colors.textPrimary },
  ownerCity: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ownerCityText: { fontSize: rs(13), color: colors.textSecondary },
  healthRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  healthItem: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.md },
  healthGood: { backgroundColor: `${colors.success}15` },
  healthBad: { backgroundColor: colors.inputBg },
  healthText: { fontSize: rs(13), color: colors.textPrimary, fontWeight: '500' },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  statusLabel: { fontSize: rs(13), color: colors.textSecondary, fontWeight: '500' },
  gallery: { flexDirection: 'row', flexWrap: 'wrap', gap: GALLERY_GAP },
  galleryTile: { width: GALLERY_TILE, height: GALLERY_TILE, borderRadius: radius.md, overflow: 'hidden' },
  galleryImage: { width: '100%', height: '100%' },
  galleryMoreOverlay: {
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryMoreText: { fontSize: rs(18), fontWeight: '800', color: colors.white },
  puppyBtn: {
    backgroundColor: `${colors.secondary}15`,
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: `${colors.secondary}40`,
    ...shadow.soft,
  },
  puppyBtnText: {
    fontSize: rs(16),
    fontWeight: '700',
    color: colors.secondary,
  },
  ctaBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  likeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingVertical: 16,
    ...shadow.clayPrimary,
  },
  likeBtnText: { fontSize: rs(16), fontWeight: '800', color: colors.white },
  offscreen: { position: 'absolute', top: -9999, left: -9999, opacity: 0 },
});
