import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft, Phone, MapPin, Siren, Banknote } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { LostPet } from '../../types/database';
import { getLostPetById, updateLostPetStatus } from '../../api/lostPets';
import { getOrCreateContactThread } from '../../api/messages';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Button } from '../../components/common/Button';
import { useAuthStore } from '../../store/authStore';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

type RouteType = RouteProp<RootStackParamList, 'LostPetDetail'>;

export const LostPetDetailScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteType>();
  const { lostPetId } = route.params;
  const { supabaseUser } = useAuthStore();

  const [lostPet, setLostPet] = useState<LostPet | null>(null);
  const [loading, setLoading] = useState(true);
  const [contacting, setContacting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const isOwner = !!lostPet && lostPet.user_id === supabaseUser?.id;

  useEffect(() => {
    getLostPetById(lostPetId).then((data) => {
      setLostPet(data);
      setLoading(false);
    });
  }, [lostPetId]);

  const handleContact = async () => {
    if (!lostPet || !supabaseUser) return;
    if (lostPet.user_id === supabaseUser.id) {
      Alert.alert(t('common.error'), t('lostPet.cannotContactSelf'));
      return;
    }
    setContacting(true);
    try {
      const thread = await getOrCreateContactThread('lost_pet', lostPet.id, lostPet.user_id);
      navigation.navigate('Chat', { matchId: thread.id, petName: lostPet.pet_name, petPhoto: lostPet.photos[0] ?? '' });
    } catch (err) {
      console.error('getOrCreateContactThread(lost_pet) failed:', err);
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setContacting(false);
    }
  };

  const handleMarkFound = () => {
    if (!lostPet) return;
    Alert.alert(
      t('lostPet.markFoundTitle'),
      t('lostPet.markFoundConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('lostPet.markFound'),
          onPress: async () => {
            setUpdatingStatus(true);
            try {
              await updateLostPetStatus(lostPet.id, 'found');
              navigation.goBack();
            } catch (err) {
              console.error('updateLostPetStatus failed:', err);
              Alert.alert(t('common.error'), t('common.retry'));
            } finally {
              setUpdatingStatus(false);
            }
          },
        },
      ]
    );
  };

  if (loading) return <LoadingSpinner fullscreen />;
  if (!lostPet) {
    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} accessibilityLabel={t('common.back')}>
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.notFound}>{t('common.error')}</Text>
      </SafeAreaView>
    );
  }

  const handleCall = () => {
    if (lostPet.contact_phone) Linking.openURL(`tel:${lostPet.contact_phone}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn} accessibilityLabel={t('common.back')}>
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{lostPet.pet_name}</Text>
        <View style={styles.headerBtn} />
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, isTablet && styles.scrollTablet]} showsVerticalScrollIndicator={false}>
        {lostPet.photos?.[0] && (
          <Image source={{ uri: lostPet.photos[0] }} style={styles.hero} contentFit="cover" accessibilityLabel={lostPet.pet_name} />
        )}

        <View style={styles.alertBadge}>
          <Siren size={rs(13)} color={colors.lostPet} strokeWidth={2.25} />
          <Text style={styles.alertBadgeText}>{t('lostPet.badge')}</Text>
        </View>

        {lostPet.reward_amount && (
          <View style={styles.rewardBadge}>
            <Banknote size={rs(13)} color="#B8860B" strokeWidth={2.25} />
            <Text style={styles.rewardText}>{t('lostPet.rewardLabel')}: ₺{lostPet.reward_amount}</Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.petName}>{lostPet.pet_name}</Text>
          {lostPet.last_seen_address && (
            <View style={styles.infoRow}>
              <MapPin size={14} color="#E53935" />
              <Text style={styles.infoText}>{lostPet.last_seen_address}</Text>
            </View>
          )}
          {lostPet.last_seen_date && (
            <Text style={styles.dateText}>{t('lostPet.lastSeen')}: {new Date(lostPet.last_seen_date).toLocaleDateString()}</Text>
          )}
        </View>

        {lostPet.description && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>{t('petDetail.about')}</Text>
            <Text style={styles.description}>{lostPet.description}</Text>
          </View>
        )}

        <Button
          label={`📢 ${t('lostPet.sawIt')}`}
          onPress={() => navigation.navigate('ReportSighting', { lostPetId })}
          style={styles.sightingBtn}
        />

        {isOwner ? (
          <Button
            label={t('lostPet.markFound')}
            onPress={handleMarkFound}
            loading={updatingStatus}
            variant="secondary"
            style={styles.sightingBtn}
          />
        ) : (
          <Button
            label={t('lostPet.contactOwner')}
            onPress={handleContact}
            loading={contacting}
            variant="secondary"
            style={styles.sightingBtn}
          />
        )}

        {lostPet.contact_phone && (
          <TouchableOpacity style={styles.callBtn} onPress={handleCall} accessibilityLabel={t('lostPet.contactOwner')} accessibilityRole="button">
            <Phone size={18} color="#E53935" />
            <Text style={styles.callBtnText}>{lostPet.contact_phone}</Text>
          </TouchableOpacity>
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
  hero: { width: '100%', height: 280, borderRadius: radius.xl, overflow: 'hidden' },
  alertBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(229,57,53,0.12)', alignSelf: 'flex-start', borderRadius: radius.full, paddingHorizontal: 12, paddingVertical: 4 },
  alertBadgeText: { fontSize: rs(12), fontWeight: '700', color: '#E53935' },
  rewardBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,215,0,0.2)', borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 8, alignSelf: 'flex-start' },
  rewardText: { fontSize: rs(14), fontWeight: '700', color: '#B8860B' },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, gap: 8, ...shadow.soft },
  petName: { fontSize: rs(22), fontWeight: '800', color: colors.textPrimary },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  infoText: { fontSize: rs(13), color: colors.textSecondary, flex: 1 },
  dateText: { fontSize: rs(13), color: colors.textMuted },
  sectionTitle: { fontSize: rs(14), fontWeight: '700', color: colors.textPrimary },
  description: { fontSize: rs(14), color: colors.textSecondary, lineHeight: rs(22) },
  sightingBtn: { marginTop: 8 },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(229,57,53,0.08)',
    borderRadius: radius.md,
    padding: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(229,57,53,0.2)',
    marginBottom: 24,
  },
  callBtnText: { fontSize: rs(16), fontWeight: '700', color: '#E53935' },
});
