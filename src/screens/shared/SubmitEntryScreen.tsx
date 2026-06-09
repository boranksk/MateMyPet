import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { ChevronLeft, Camera, CheckCircle } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Button } from '../../components/common/Button';
import { usePetStore } from '../../store/petStore';
import { useAuthStore } from '../../store/authStore';
import { submitEntry, uploadEntryPhoto, getMyEntry, getContestById } from '../../api/contests';
import { Contest, ContestEntry } from '../../types/database';
import { colors } from '../../theme/colors';
import { rs, wp, isTablet } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';
import i18n from '../../i18n';

type RouteType = RouteProp<RootStackParamList, 'SubmitEntry'>;

export const SubmitEntryScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteType>();
  const { contestId } = route.params;

  const { myPets, activePet } = usePetStore();
  const { profile } = useAuthStore();

  const [contest, setContest] = useState<Contest | null>(null);
  const [existingEntry, setExistingEntry] = useState<ContestEntry | null>(null);
  const [selectedPetId, setSelectedPetId] = useState<string>(activePet?.id ?? '');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      const [c, entry] = await Promise.all([
        getContestById(contestId),
        getMyEntry(contestId),
      ]);
      setContest(c);
      setExistingEntry(entry);
      setLoading(false);
    })();
  }, [contestId]);

  const handlePickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!selectedPetId) {
      Alert.alert(t('contests.selectPetRequired'));
      return;
    }
    if (!photoUri) {
      Alert.alert(t('contests.photoRequired'));
      return;
    }
    if (!profile?.id) return;

    setSubmitting(true);
    try {
      const publicUrl = await uploadEntryPhoto(profile.id, photoUri);
      await submitEntry(contestId, selectedPetId, publicUrl, caption.trim() || undefined);
      Alert.alert(t('contests.submitted'), t('contests.submittedHint'), [
        { text: t('common.ok'), onPress: () => navigation.goBack() },
      ]);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      Alert.alert(t('common.error'), msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullscreen />;

  const contestTitle = contest
    ? (i18n.language === 'tr' ? contest.title_tr : contest.title_en)
    : '';

  if (existingEntry) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn} accessibilityLabel={t('common.back')}>
            <ChevronLeft size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('contests.submit')}</Text>
          <View style={styles.headerBtn} />
        </View>
        <View style={styles.alreadyContainer}>
          <CheckCircle size={56} color={colors.primary} />
          <Text style={styles.alreadyTitle}>{t('contests.alreadyEntered')}</Text>
          <Text style={styles.alreadySub}>{t('contests.alreadyEnteredHint')}</Text>
          <Image
            source={{ uri: existingEntry.photo_url }}
            style={styles.existingPhoto}
            contentFit="cover"
            accessibilityLabel={t('contests.submit')}
          />
          {existingEntry.caption ? (
            <Text style={styles.existingCaption}>{existingEntry.caption}</Text>
          ) : null}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn} accessibilityLabel={t('common.back')}>
            <ChevronLeft size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {contest?.theme_emoji} {contestTitle}
          </Text>
          <View style={styles.headerBtn} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.scroll, isTablet && styles.scrollTablet]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionLabel}>{t('contests.selectPet')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.petsRow}>
            {myPets.map((pet) => {
              const selected = pet.id === selectedPetId;
              return (
                <TouchableOpacity
                  key={pet.id}
                  style={[styles.petChip, selected && styles.petChipSelected]}
                  onPress={() => setSelectedPetId(pet.id)}
                  accessibilityLabel={pet.name}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  {pet.photos?.[0] ? (
                    <Image
                      source={{ uri: pet.photos[0] }}
                      style={styles.petChipAvatar}
                      contentFit="cover"
                      accessibilityLabel={pet.name}
                    />
                  ) : (
                    <View style={[styles.petChipAvatar, styles.petChipAvatarPlaceholder]} />
                  )}
                  <Text style={[styles.petChipName, selected && styles.petChipNameSelected]} numberOfLines={1}>
                    {pet.name}
                  </Text>
                  {selected && (
                    <CheckCircle size={16} color={colors.primary} style={styles.petChipCheck} />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={styles.sectionLabel}>{t('contests.choosePhoto')}</Text>
          <TouchableOpacity
            style={styles.photoPicker}
            onPress={handlePickPhoto}
            accessibilityLabel={t('contests.choosePhoto')}
            accessibilityRole="button"
          >
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photoPreview} contentFit="cover" accessibilityLabel="Selected photo" />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Camera size={40} color={colors.textMuted} />
                <Text style={styles.photoPlaceholderText}>{t('contests.tapToSelect')}</Text>
              </View>
            )}
          </TouchableOpacity>

          {photoUri && (
            <TouchableOpacity style={styles.changePhotoBtn} onPress={handlePickPhoto}>
              <Text style={styles.changePhotoBtnText}>{t('contests.changePhoto')}</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.sectionLabel}>{t('contests.caption')} <Text style={styles.optional}>({t('common.optional')})</Text></Text>
          <TextInput
            style={styles.captionInput}
            value={caption}
            onChangeText={setCaption}
            placeholder={t('contests.captionHint')}
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={3}
            maxLength={200}
            accessibilityLabel={t('contests.caption')}
          />
          <Text style={styles.charCount}>{caption.length}/200</Text>

          <Button
            label={submitting ? t('common.loading') : t('contests.submit')}
            onPress={handleSubmit}
            disabled={submitting || !selectedPetId || !photoUri}
            style={styles.submitBtn}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  headerBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: rs(17), fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  scroll: { padding: 20, gap: 12 },
  scrollTablet: { maxWidth: 540, alignSelf: 'center', width: '100%' },
  sectionLabel: { fontSize: rs(14), fontWeight: '700', color: colors.textPrimary, marginTop: 8 },
  optional: { fontWeight: '400', color: colors.textMuted },
  petsRow: { flexGrow: 0, marginBottom: 4 },
  petChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.white,
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    ...shadow.soft,
  },
  petChipSelected: { borderColor: colors.primary },
  petChipAvatar: { width: 32, height: 32, borderRadius: 16 },
  petChipAvatarPlaceholder: { backgroundColor: colors.inputBg },
  petChipName: { fontSize: rs(13), fontWeight: '600', color: colors.textPrimary, maxWidth: 80 },
  petChipNameSelected: { color: colors.primary },
  petChipCheck: { marginLeft: 2 },
  photoPicker: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.inputBg,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    aspectRatio: 1,
    width: wp(100) - 40,
    maxWidth: 400,
    alignSelf: 'center',
  },
  photoPreview: { width: '100%', height: '100%' },
  photoPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  photoPlaceholderText: { fontSize: rs(14), color: colors.textMuted, fontWeight: '600' },
  changePhotoBtn: { alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 20 },
  changePhotoBtnText: { fontSize: rs(14), color: colors.primary, fontWeight: '700' },
  captionInput: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: 14,
    fontSize: rs(14),
    color: colors.textPrimary,
    minHeight: 88,
    textAlignVertical: 'top',
    ...shadow.soft,
  },
  charCount: { fontSize: rs(11), color: colors.textMuted, textAlign: 'right' },
  submitBtn: { marginTop: 12, marginBottom: 24 },
  alreadyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 },
  alreadyTitle: { fontSize: rs(20), fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  alreadySub: { fontSize: rs(14), color: colors.textSecondary, textAlign: 'center' },
  existingPhoto: { width: wp(60), height: wp(60), maxWidth: 300, maxHeight: 300, borderRadius: radius.xl },
  existingCaption: { fontSize: rs(14), color: colors.textSecondary, textAlign: 'center', fontStyle: 'italic' },
});
