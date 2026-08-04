import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft, ChevronRight, Phone, MapPin, Home, Landmark } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { AdoptionListing } from '../../types/database';
import { getAdoptionListingById, updateAdoptionStatus } from '../../api/adoption';
import { getOrCreateContactThread } from '../../api/messages';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Button } from '../../components/common/Button';
import { useAuthStore } from '../../store/authStore';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

type RouteType = RouteProp<RootStackParamList, 'AdoptionDetail'>;

const { width: screenWidth } = Dimensions.get('window');
const PHOTO_WIDTH = screenWidth - 32;

export const AdoptionDetailScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteType>();
  const { listingId } = route.params;
  const { supabaseUser } = useAuthStore();

  const [listing, setListing] = useState<AdoptionListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(0);
  const [contacting, setContacting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const photoScrollRef = useRef<ScrollView>(null);
  const isOwner = !!listing && listing.user_id === supabaseUser?.id;

  const goToPhoto = (index: number) => {
    photoScrollRef.current?.scrollTo({ x: index * PHOTO_WIDTH, animated: true });
    setActivePhoto(index);
  };

  const handleContact = async () => {
    if (!listing || !supabaseUser) return;
    if (listing.user_id === supabaseUser.id) {
      Alert.alert(t('common.error'), t('adoption.cannotContactSelf'));
      return;
    }
    setContacting(true);
    try {
      const thread = await getOrCreateContactThread('adoption', listing.id, listing.user_id);
      navigation.navigate('Chat', { matchId: thread.id, petName: listing.pet_name, petPhoto: listing.photos[0] ?? '' });
    } catch (err) {
      console.error('getOrCreateContactThread(adoption) failed:', err);
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setContacting(false);
    }
  };

  const handleMarkAdopted = () => {
    if (!listing) return;
    Alert.alert(
      t('adoption.markAdoptedTitle'),
      t('adoption.markAdoptedConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('adoption.markAdopted'),
          onPress: async () => {
            setUpdatingStatus(true);
            try {
              await updateAdoptionStatus(listing.id, 'adopted');
              navigation.goBack();
            } catch (err) {
              console.error('updateAdoptionStatus failed:', err);
              Alert.alert(t('common.error'), t('common.retry'));
            } finally {
              setUpdatingStatus(false);
            }
          },
        },
      ]
    );
  };

  useEffect(() => {
    getAdoptionListingById(listingId).then((data) => {
      setListing(data);
      setLoading(false);
    });
  }, [listingId]);

  if (loading) return <LoadingSpinner fullscreen />;
  if (!listing) {
    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} accessibilityLabel={t('common.back')}>
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.notFound}>{t('common.error')}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn} accessibilityLabel={t('common.back')}>
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{listing.pet_name}</Text>
        <View style={styles.headerBtn} />
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, isTablet && styles.scrollTablet]} showsVerticalScrollIndicator={false}>
        {listing.photos && listing.photos.length > 0 && (
          <View>
            <View>
              <ScrollView
                ref={photoScrollRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(e) => setActivePhoto(Math.round(e.nativeEvent.contentOffset.x / PHOTO_WIDTH))}
              >
                {listing.photos.map((uri, i) => (
                  <Image
                    key={uri}
                    source={{ uri }}
                    style={styles.hero}
                    contentFit="cover"
                    accessibilityLabel={`${listing.pet_name} ${i + 1}/${listing.photos.length}`}
                  />
                ))}
              </ScrollView>

              {activePhoto > 0 && (
                <TouchableOpacity
                  style={[styles.navBtn, styles.navBtnLeft]}
                  onPress={() => goToPhoto(activePhoto - 1)}
                  accessibilityLabel={t('adoption.prevPhoto')}
                  accessibilityRole="button"
                >
                  <ChevronLeft size={20} color={colors.white} />
                </TouchableOpacity>
              )}
              {activePhoto < listing.photos.length - 1 && (
                <TouchableOpacity
                  style={[styles.navBtn, styles.navBtnRight]}
                  onPress={() => goToPhoto(activePhoto + 1)}
                  accessibilityLabel={t('adoption.nextPhoto')}
                  accessibilityRole="button"
                >
                  <ChevronRight size={20} color={colors.white} />
                </TouchableOpacity>
              )}
            </View>

            {listing.photos.length > 1 && (
              <View style={styles.dotsRow}>
                {listing.photos.map((uri, i) => (
                  <View key={uri} style={[styles.dot, i === activePhoto && styles.dotActive]} />
                ))}
              </View>
            )}
          </View>
        )}

        <View style={styles.badge}>
          <Home size={rs(13)} color={colors.adoption} strokeWidth={2.25} />
          <Text style={styles.badgeText}>{t('adoption.badge')}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.petName}>{listing.pet_name}</Text>
          <View style={styles.infoRow}>
            <MapPin size={14} color={colors.textMuted} />
            <Text style={styles.infoText}>{listing.city}</Text>
          </View>
          <Text style={styles.breed}>
            {[listing.species, listing.breed, listing.age_estimate].filter(Boolean).join(' • ')}
          </Text>
          {listing.is_from_shelter && listing.shelter_name && (
            <View style={styles.shelterBadge}>
              <Landmark size={rs(12)} color={colors.secondaryDark} strokeWidth={2.25} />
              <Text style={styles.shelterText}>{listing.shelter_name}</Text>
            </View>
          )}
        </View>

        {listing.description && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>{t('petDetail.about')}</Text>
            <Text style={styles.description}>{listing.description}</Text>
          </View>
        )}

        {isOwner ? (
          <Button
            label={t('adoption.markAdopted')}
            onPress={handleMarkAdopted}
            loading={updatingStatus}
            variant="secondary"
            style={styles.adoptBtn}
          />
        ) : (
          <Button
            label={t('adoption.contactOwner')}
            onPress={handleContact}
            loading={contacting}
            style={styles.adoptBtn}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  headerBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: rs(17), fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  notFound: { textAlign: 'center', marginTop: 40, color: colors.textMuted, fontSize: rs(16) },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', margin: 8 },
  scroll: { padding: 16, gap: 12 },
  scrollTablet: { maxWidth: 600, alignSelf: 'center', width: '100%' },
  hero: { width: PHOTO_WIDTH, height: 280, borderRadius: radius.xl, overflow: 'hidden' },
  navBtn: {
    position: 'absolute',
    top: 280 / 2 - 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnLeft: { left: 10 },
  navBtnRight: { right: 10 },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: `${colors.adoption}40` },
  dotActive: { backgroundColor: colors.adoption, width: 16 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(108,99,255,0.12)', alignSelf: 'flex-start', borderRadius: radius.full, paddingHorizontal: 12, paddingVertical: 4 },
  badgeText: { fontSize: rs(12), fontWeight: '700', color: '#6C63FF' },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, gap: 8, ...shadow.soft },
  petName: { fontSize: rs(22), fontWeight: '800', color: colors.textPrimary },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  infoText: { fontSize: rs(13), color: colors.textSecondary },
  breed: { fontSize: rs(14), color: colors.textSecondary },
  shelterBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: `${colors.secondary}12`, borderRadius: radius.md, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  shelterText: { fontSize: rs(12), color: colors.secondary, fontWeight: '600' },
  sectionTitle: { fontSize: rs(14), fontWeight: '700', color: colors.textPrimary },
  description: { fontSize: rs(14), color: colors.textSecondary, lineHeight: rs(22) },
  adoptBtn: { marginTop: 8, marginBottom: 24 },
});
