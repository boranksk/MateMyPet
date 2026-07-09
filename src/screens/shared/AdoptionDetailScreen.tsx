import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft, Phone, MapPin, Home, Landmark } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { AdoptionListing } from '../../types/database';
import { getAdoptionListingById } from '../../api/adoption';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Button } from '../../components/common/Button';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

type RouteType = RouteProp<RootStackParamList, 'AdoptionDetail'>;

export const AdoptionDetailScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteType>();
  const { listingId } = route.params;

  const [listing, setListing] = useState<AdoptionListing | null>(null);
  const [loading, setLoading] = useState(true);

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
        {listing.photos?.[0] && (
          <Image source={{ uri: listing.photos[0] }} style={styles.hero} contentFit="cover" accessibilityLabel={listing.pet_name} />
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
          {listing.breed && <Text style={styles.breed}>{listing.breed}</Text>}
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

        <Button
          label={t('adoption.adopt')}
          onPress={() => Alert.alert(t('adoption.contactTitle'), t('common.ok'))}
          style={styles.adoptBtn}
        />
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
  hero: { width: '100%', height: 280, borderRadius: radius.xl, overflow: 'hidden' },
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
