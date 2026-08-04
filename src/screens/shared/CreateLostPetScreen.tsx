import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { ChevronLeft, Camera, X, Siren } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Button } from '../../components/common/Button';
import { createLostPetListing, uploadLostPetPhoto, updateLostPetPhotos } from '../../api/lostPets';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

// Turkish mobile numbers: +90 5 is fixed, the remaining 9 digits are user-editable (XX XXX XX XX).
const formatPhoneDigits = (digits: string) => {
  let out = digits.slice(0, 2);
  if (digits.length > 2) out += ' ' + digits.slice(2, 5);
  if (digits.length > 5) out += ' ' + digits.slice(5, 7);
  if (digits.length > 7) out += ' ' + digits.slice(7, 9);
  return out;
};

export const CreateLostPetScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();

  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState('');
  const [breed, setBreed] = useState('');
  const [description, setDescription] = useState('');
  const [lastSeenAddress, setLastSeenAddress] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [rewardAmount, setRewardAmount] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const SPECIES_OPTIONS = ['Kedi', 'Köpek', 'Kuş', 'Tavşan', 'Diğer'];
  const canSubmit = petName.trim().length > 0 && species.length > 0 && lastSeenAddress.trim().length > 0 && phoneDigits.length === 9;

  const pickPhoto = async () => {
    if (photos.length >= 5) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 5 - photos.length,
      quality: 0.85,
    });
    if (!result.canceled && result.assets.length > 0) setPhotos((p) => [...p, ...result.assets.map((a) => a.uri)].slice(0, 5));
  };

  const handleSubmit = async () => {
    if (photos.length === 0) {
      Alert.alert(t('common.error'), t('lostPet.photoRequired'));
      return;
    }
    setSubmitting(true);
    try {
      const listing = await createLostPetListing({
        pet_id: null,
        pet_name: petName.trim(),
        species,
        breed: breed.trim() || null,
        description: description.trim(),
        photos: [],
        last_seen_lat: null,
        last_seen_lng: null,
        last_seen_date: new Date().toISOString(),
        last_seen_address: lastSeenAddress.trim(),
        contact_phone: `+90 5${formatPhoneDigits(phoneDigits)}`,
        reward_amount: rewardAmount ? parseInt(rewardAmount, 10) : null,
      });

      const uploadedUrls = await Promise.all(
        photos.map((uri, i) => uploadLostPetPhoto(listing.user_id, uri, i))
      );
      await updateLostPetPhotos(listing.id, uploadedUrls);

      navigation.goBack();
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} accessibilityLabel={t('common.back')}>
            <ChevronLeft size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('lostPet.create')}</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView contentContainerStyle={[styles.scroll, isTablet && styles.scrollTablet]} keyboardShouldPersistTaps="handled">
          <View style={styles.alertBanner}>
            <Siren size={rs(15)} color={colors.lostPet} strokeWidth={2.25} />
            <Text style={styles.alertBannerText}>{t('lostPet.urgentNote')}</Text>
          </View>

          <Text style={styles.label}>{t('lostPet.petName')} *</Text>
          <TextInput style={styles.input} value={petName} onChangeText={setPetName} placeholder={t('lostPet.petNameHint')} placeholderTextColor={colors.textMuted} accessibilityLabel={t('lostPet.petName')} />

          <Text style={styles.label}>{t('adoption.species')} *</Text>
          <View style={styles.chipRow}>
            {SPECIES_OPTIONS.map((s) => (
              <TouchableOpacity key={s} style={[styles.chip, species === s && styles.chipActive]} onPress={() => setSpecies(s)} accessibilityLabel={s} accessibilityRole="button">
                <Text style={[styles.chipText, species === s && styles.chipTextActive]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>{t('adoption.breed')}</Text>
          <TextInput style={styles.input} value={breed} onChangeText={setBreed} placeholder={t('adoption.breedHint')} placeholderTextColor={colors.textMuted} accessibilityLabel={t('adoption.breed')} />

          <Text style={styles.label}>{t('lostPet.description')} *</Text>
          <TextInput style={[styles.input, styles.textArea]} value={description} onChangeText={setDescription} placeholder={t('lostPet.descriptionHint')} placeholderTextColor={colors.textMuted} multiline numberOfLines={4} textAlignVertical="top" maxLength={400} accessibilityLabel={t('lostPet.description')} />

          <Text style={styles.label}>{t('lostPet.lastSeenAddress')} *</Text>
          <TextInput style={styles.input} value={lastSeenAddress} onChangeText={setLastSeenAddress} placeholder={t('lostPet.lastSeenHint')} placeholderTextColor={colors.textMuted} accessibilityLabel={t('lostPet.lastSeenAddress')} />

          <Text style={styles.label}>{t('lostPet.contactPhone')} *</Text>
          <View style={styles.phoneRow}>
            <Text style={styles.phonePrefix}>+90 5</Text>
            <TextInput
              style={styles.phoneInput}
              value={formatPhoneDigits(phoneDigits)}
              onChangeText={(text) => setPhoneDigits(text.replace(/\D/g, '').slice(0, 9))}
              placeholder="XX XXX XX XX"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              accessibilityLabel={t('lostPet.contactPhone')}
            />
          </View>

          <Text style={styles.label}>{t('lostPet.reward')}</Text>
          <TextInput style={styles.input} value={rewardAmount} onChangeText={setRewardAmount} placeholder="Örn: 500 (₺)" placeholderTextColor={colors.textMuted} keyboardType="numeric" accessibilityLabel={t('lostPet.reward')} />

          <Text style={styles.label}>{t('adoption.photos')}</Text>
          <View style={styles.photosGrid}>
            {photos.map((uri, i) => (
              <View key={i} style={styles.photoThumb}>
                <Image source={{ uri }} style={styles.thumbImg} contentFit="cover" />
                <TouchableOpacity style={styles.removePhotoBtn} onPress={() => setPhotos((p) => p.filter((_, j) => j !== i))} accessibilityLabel={t('common.remove')} accessibilityRole="button">
                  <X size={12} color={colors.white} />
                </TouchableOpacity>
              </View>
            ))}
            {photos.length < 5 && (
              <TouchableOpacity style={styles.addPhotoBtn} onPress={pickPhoto} accessibilityLabel={t('adoption.photos')} accessibilityRole="button">
                <Camera size={24} color={colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button label={t('lostPet.submit')} onPress={handleSubmit} disabled={!canSubmit || submitting} loading={submitting} variant="primary" />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: rs(18), fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  scroll: { padding: 20, gap: 10 },
  scrollTablet: { maxWidth: 560, alignSelf: 'center', width: '100%' },
  alertBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFEBEE', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#FFCDD2' },
  alertBannerText: { fontSize: rs(13), color: '#C62828', fontWeight: '600' },
  label: { fontSize: rs(13), fontWeight: '600', color: colors.textPrimary, marginBottom: -4 },
  input: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 12, fontSize: rs(15), color: colors.textPrimary, ...shadow.soft },
  phoneRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, paddingLeft: 14, ...shadow.soft },
  phonePrefix: { fontSize: rs(15), fontWeight: '700', color: colors.textPrimary },
  phoneInput: { flex: 1, paddingHorizontal: 6, paddingVertical: 12, fontSize: rs(15), color: colors.textPrimary },
  textArea: { height: 100 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.full, backgroundColor: colors.inputBg, borderWidth: 1.5, borderColor: colors.border },
  chipActive: { backgroundColor: '#E53935', borderColor: '#E53935' },
  chipText: { fontSize: rs(13), fontWeight: '600', color: colors.textSecondary },
  chipTextActive: { color: colors.white },
  photosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoThumb: { width: 80, height: 80, borderRadius: radius.md, overflow: 'hidden', position: 'relative' },
  thumbImg: { width: '100%', height: '100%' },
  removePhotoBtn: { position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center' },
  addPhotoBtn: { width: 80, height: 80, borderRadius: radius.md, backgroundColor: colors.inputBg, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border, borderStyle: 'dashed' },
  footer: { padding: 20, paddingTop: 8 },
});
