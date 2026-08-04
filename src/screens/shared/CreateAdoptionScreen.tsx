import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { ChevronLeft, Camera, X } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Button } from '../../components/common/Button';
import { createAdoptionListing, uploadAdoptionPhoto, updateAdoptionListingPhotos } from '../../api/adoption';
import { useAuthStore } from '../../store/authStore';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

const SPECIES_OPTIONS = ['Kedi', 'Köpek', 'Kuş', 'Tavşan', 'Diğer'];

export const CreateAdoptionScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { profile } = useAuthStore();

  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState('');
  const [breed, setBreed] = useState('');
  const [ageEstimate, setAgeEstimate] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('');
  const [isShelter, setIsShelter] = useState(false);
  const [shelterName, setShelterName] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = petName.trim().length > 0 && species.length > 0 && description.trim().length > 0 && city.trim().length > 0;

  const pickPhoto = async () => {
    if (photos.length >= 5) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 5 - photos.length,
      quality: 0.85,
    });
    if (!result.canceled && result.assets.length > 0) {
      setPhotos((prev) => [...prev, ...result.assets.map((a) => a.uri)].slice(0, 5));
    }
  };

  const handleSubmit = async () => {
    if (!profile) return;
    if (photos.length === 0) {
      Alert.alert(t('common.error'), t('adoption.photoRequired'));
      return;
    }
    setSubmitting(true);
    try {
      const listing = await createAdoptionListing({
        pet_name: petName.trim(),
        species,
        breed: breed.trim() || null,
        age_estimate: ageEstimate.trim() || null,
        gender: null,
        size: null,
        photos: [],
        description: description.trim(),
        city: city.trim(),
        lat: null,
        lng: null,
        is_from_shelter: isShelter,
        shelter_name: isShelter ? shelterName.trim() || null : null,
      });

      if (photos.length > 0) {
        const uploadedUrls = await Promise.all(
          photos.map((uri, i) => uploadAdoptionPhoto(listing.user_id, uri, i))
        );
        await updateAdoptionListingPhotos(listing.id, uploadedUrls);
      }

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
          <Text style={styles.title}>{t('adoption.create')}</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView contentContainerStyle={[styles.scroll, isTablet && styles.scrollTablet]} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>{t('adoption.petName')} *</Text>
          <TextInput style={styles.input} value={petName} onChangeText={setPetName} placeholder={t('adoption.petNameHint')} placeholderTextColor={colors.textMuted} accessibilityLabel={t('adoption.petName')} />

          <Text style={styles.label}>{t('adoption.species')} *</Text>
          <View style={styles.chipRow}>
            {SPECIES_OPTIONS.map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, species === s && styles.chipActive]}
                onPress={() => setSpecies(s)}
                accessibilityLabel={s}
                accessibilityRole="button"
              >
                <Text style={[styles.chipText, species === s && styles.chipTextActive]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>{t('adoption.breed')}</Text>
          <TextInput style={styles.input} value={breed} onChangeText={setBreed} placeholder={t('adoption.breedHint')} placeholderTextColor={colors.textMuted} accessibilityLabel={t('adoption.breed')} />

          <Text style={styles.label}>{t('adoption.ageEstimate')}</Text>
          <TextInput style={styles.input} value={ageEstimate} onChangeText={setAgeEstimate} placeholder="Örn: 6 aylık, 2 yaşında" placeholderTextColor={colors.textMuted} accessibilityLabel={t('adoption.ageEstimate')} />

          <Text style={styles.label}>{t('adoption.city')} *</Text>
          <TextInput style={styles.input} value={city} onChangeText={setCity} placeholder={t('adoption.cityHint')} placeholderTextColor={colors.textMuted} accessibilityLabel={t('adoption.city')} />

          <Text style={styles.label}>{t('adoption.description')} *</Text>
          <TextInput style={[styles.input, styles.textArea]} value={description} onChangeText={setDescription} placeholder={t('adoption.descriptionHint')} placeholderTextColor={colors.textMuted} multiline numberOfLines={5} textAlignVertical="top" maxLength={500} accessibilityLabel={t('adoption.description')} />

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>{t('adoption.fromShelter')}</Text>
            <Switch value={isShelter} onValueChange={setIsShelter} trackColor={{ false: colors.textMuted, true: `${colors.secondary}80` }} ios_backgroundColor={colors.textMuted} thumbColor={isShelter ? colors.secondary : colors.white} accessibilityLabel={t('adoption.fromShelter')} />
          </View>

          {isShelter && (
            <>
              <Text style={styles.label}>{t('adoption.shelterName')}</Text>
              <TextInput style={styles.input} value={shelterName} onChangeText={setShelterName} placeholder={t('adoption.shelterNameHint')} placeholderTextColor={colors.textMuted} accessibilityLabel={t('adoption.shelterName')} />
            </>
          )}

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
          <Button label={t('adoption.submit')} onPress={handleSubmit} disabled={!canSubmit || submitting} loading={submitting} variant="primary" />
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
  label: { fontSize: rs(13), fontWeight: '600', color: colors.textPrimary, marginBottom: -4 },
  input: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 12, fontSize: rs(15), color: colors.textPrimary, ...shadow.soft },
  textArea: { height: 120 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.full, backgroundColor: colors.inputBg, borderWidth: 1.5, borderColor: colors.border },
  chipActive: { backgroundColor: '#6C63FF', borderColor: '#6C63FF' },
  chipText: { fontSize: rs(13), fontWeight: '600', color: colors.textSecondary },
  chipTextActive: { color: colors.white },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.white, borderRadius: radius.md, padding: 14, ...shadow.soft },
  switchLabel: { fontSize: rs(15), fontWeight: '600', color: colors.textPrimary },
  photosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoThumb: { width: 80, height: 80, borderRadius: radius.md, overflow: 'hidden', position: 'relative' },
  thumbImg: { width: '100%', height: '100%' },
  removePhotoBtn: { position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center' },
  addPhotoBtn: { width: 80, height: 80, borderRadius: radius.md, backgroundColor: colors.inputBg, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border, borderStyle: 'dashed' },
  footer: { padding: 20, paddingTop: 8 },
});
