import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView, TextInput, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { Pet, AdoptionListing, LostPet } from '../../types/database';
import { getPendingPets, approvePet, rejectPet } from '../../api/pets';
import { getPendingAdoptionListings, approveAdoptionListing, rejectAdoptionListing } from '../../api/adoption';
import { getPendingLostPets, approveLostPet, rejectLostPet } from '../../api/lostPets';
import { Button } from '../../components/common/Button';
import { BottomSheet } from '../../components/common/BottomSheet';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

type ReviewItem = {
  id: string;
  title: string;
  subtitle: string;
  photos: string[];
  description: string | null;
  detailLines: string[];
};

type ReviewTab = 'pets' | 'adoption' | 'lost';

export const AdminReviewScreen: React.FC = () => {
  const { t } = useTranslation();
  const [tab, setTab] = useState<ReviewTab>('pets');
  const [pets, setPets] = useState<Pet[]>([]);
  const [adoptions, setAdoptions] = useState<AdoptionListing[]>([]);
  const [lostPets, setLostPets] = useState<LostPet[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejecting, setRejecting] = useState<ReviewItem | null>(null);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async (which: ReviewTab) => {
    setLoading(true);
    try {
      if (which === 'pets') setPets(await getPendingPets());
      if (which === 'adoption') setAdoptions(await getPendingAdoptionListings());
      if (which === 'lost') setLostPets(await getPendingLostPets());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(tab); }, [tab, load]);

  const mark = (v: boolean | undefined) => (v ? '✓' : '✗');

  const items: ReviewItem[] =
    tab === 'pets'
      ? pets.map((p) => ({
          id: p.id,
          title: p.name,
          subtitle: `${t(`wizard.${p.species}`)} · ${p.breed || '-'} · ${t(`wizard.${p.gender}`)} · ${t(`wizard.${p.size}`)}`,
          photos: p.photos,
          description: p.bio,
          detailLines: [
            `${t('wizard.vaccineKarma')} ${mark(p.vaccine_karma)} · ${t('wizard.vaccineKuduz')} ${mark(p.vaccine_kuduz)} · ${t('wizard.vaccineLosemi')} ${mark(p.vaccine_losemi)}`,
            `${t('petDetail.dewormed')} ${mark(p.is_dewormed)} · ${t('petDetail.neutered')} ${mark(p.is_neutered)}`,
            ...(p.personality_tags.length > 0
              ? [p.personality_tags.map((tag) => t(`wizard.${tag}`)).join(', ')]
              : []),
          ],
        }))
      : tab === 'adoption'
      ? adoptions.map((a) => ({
          id: a.id,
          title: a.pet_name,
          subtitle: `${a.species} · ${a.breed || '-'} · ${a.city}`,
          photos: a.photos,
          description: a.description,
          detailLines: [
            ...(a.age_estimate ? [a.age_estimate] : []),
            ...(a.is_from_shelter ? [a.shelter_name || t('adoption.fromShelter')] : []),
          ],
        }))
      : lostPets.map((l) => ({
          id: l.id,
          title: l.pet_name,
          subtitle: `${l.species} · ${l.breed || '-'} · ${l.last_seen_address}`,
          photos: l.photos,
          description: l.description,
          detailLines: [`${l.last_seen_date} · ${l.contact_phone}`],
        }));

  const handleApprove = async (item: ReviewItem) => {
    setSubmitting(true);
    try {
      if (tab === 'pets') {
        await approvePet(item.id);
        setPets((prev) => prev.filter((p) => p.id !== item.id));
      } else if (tab === 'adoption') {
        await approveAdoptionListing(item.id);
        setAdoptions((prev) => prev.filter((a) => a.id !== item.id));
      } else {
        await approveLostPet(item.id);
        setLostPets((prev) => prev.filter((l) => l.id !== item.id));
      }
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejecting || !reason.trim()) return;
    setSubmitting(true);
    try {
      if (tab === 'pets') {
        await rejectPet(rejecting.id, reason.trim());
        setPets((prev) => prev.filter((p) => p.id !== rejecting.id));
      } else if (tab === 'adoption') {
        await rejectAdoptionListing(rejecting.id, reason.trim());
        setAdoptions((prev) => prev.filter((a) => a.id !== rejecting.id));
      } else {
        await rejectLostPet(rejecting.id, reason.trim());
        setLostPets((prev) => prev.filter((l) => l.id !== rejecting.id));
      }
      setRejecting(null);
      setReason('');
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setSubmitting(false);
    }
  };

  const TabButton: React.FC<{ value: ReviewTab; label: string }> = ({ value, label }) => (
    <TouchableOpacity
      style={[styles.tabBtn, tab === value && styles.tabBtnActive]}
      onPress={() => setTab(value)}
      accessibilityLabel={label}
      accessibilityRole="button"
    >
      <Text style={[styles.tabBtnText, tab === value && styles.tabBtnTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.tabs}>
        <TabButton value="pets" label={t('moderation.tabPets')} />
        <TabButton value="adoption" label={t('moderation.tabAdoption')} />
        <TabButton value="lost" label={t('moderation.tabLost')} />
      </View>

      {loading ? (
        <LoadingSpinner fullscreen />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {item.photos.length > 0 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.gallery}>
                  {item.photos.map((uri, idx) => (
                    <Image key={`${item.id}-${idx}`} source={{ uri }} style={styles.photo} contentFit="cover" />
                  ))}
                </ScrollView>
              ) : (
                <View style={[styles.photo, styles.photoPlaceholder]} />
              )}
              <Text style={styles.name}>{item.title}</Text>
              <Text style={styles.meta}>{item.subtitle}</Text>
              {item.detailLines.map((line, idx) => (
                <Text key={idx} style={styles.detailLine}>{line}</Text>
              ))}
              {item.description ? (
                <Text style={styles.bio}>“{item.description}”</Text>
              ) : null}
              <View style={styles.actions}>
                <Button
                  label={t('moderation.approve')}
                  onPress={() => handleApprove(item)}
                  disabled={submitting}
                  style={styles.approveBtn}
                />
                <Button
                  label={t('moderation.reject')}
                  onPress={() => setRejecting(item)}
                  disabled={submitting}
                  variant="danger"
                  style={styles.actionBtn}
                />
              </View>
            </View>
          )}
          ListEmptyComponent={
            <EmptyState title={t('moderation.adminEmpty')} subtitle={t('moderation.adminEmptyHint')} />
          }
        />
      )}

      <BottomSheet visible={!!rejecting} onClose={() => setRejecting(null)}>
        <Text style={styles.sheetTitle}>{t('moderation.rejectReasonTitle', { name: rejecting?.title ?? '' })}</Text>
        <TextInput
          style={styles.reasonInput}
          value={reason}
          onChangeText={setReason}
          placeholder={t('moderation.rejectReasonPlaceholder')}
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={300}
          accessibilityLabel={t('moderation.rejectReasonPlaceholder')}
        />
        <Button
          label={t('moderation.confirmReject')}
          onPress={handleRejectConfirm}
          disabled={!reason.trim() || submitting}
          loading={submitting}
          variant="danger"
          style={styles.confirmBtn}
        />
      </BottomSheet>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  tabs: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: radius.md, backgroundColor: colors.white, alignItems: 'center', borderWidth: 1.5, borderColor: colors.border },
  tabBtnActive: { borderColor: colors.primary, backgroundColor: `${colors.primary}15` },
  tabBtnText: { fontSize: rs(13), fontWeight: '600', color: colors.textSecondary },
  tabBtnTextActive: { color: colors.primary },
  list: { padding: 20, gap: 12 },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 14, gap: 8, ...shadow.soft },
  gallery: { gap: 8 },
  photo: { width: 140, height: 140, borderRadius: radius.md },
  photoPlaceholder: { backgroundColor: colors.inputBg, width: '100%' },
  name: { fontSize: rs(16), fontWeight: '700', color: colors.textPrimary, marginTop: 4 },
  meta: { fontSize: rs(13), color: colors.textSecondary },
  detailLine: { fontSize: rs(12), color: colors.textSecondary },
  bio: { fontSize: rs(13), color: colors.textPrimary, fontStyle: 'italic', lineHeight: rs(19), marginTop: 2 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  approveBtn: { flex: 1, backgroundColor: colors.success },
  actionBtn: { flex: 1 },
  sheetTitle: { fontSize: rs(17), fontWeight: '700', color: colors.textPrimary, marginBottom: 12 },
  reasonInput: {
    minHeight: 100,
    backgroundColor: colors.inputBg,
    borderRadius: radius.md,
    padding: 14,
    fontSize: rs(15),
    color: colors.textPrimary,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  confirmBtn: { marginBottom: 12 },
});
