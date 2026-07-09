import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft, Camera, X } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { RootStackParamList } from '../../types/app';
import { Button } from '../../components/common/Button';
import { ProgressBar } from '../../components/common/ProgressBar';
import { createSuccessStory, uploadSuccessStoryPhoto } from '../../api/successStories';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

type RouteType = RouteProp<RootStackParamList, 'CreateSuccessStory'>;

const TOTAL_STEPS = 3;

export const CreateSuccessStoryScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteType>();

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [litterCount, setLitterCount] = useState(1);
  const [birthDate, setBirthDate] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const matchId = route.params?.matchId ?? '';

  const canNext = step === 1
    ? title.trim().length >= 3
    : step === 2
    ? litterCount >= 1
    : photos.length > 0;

  const handleNext = () => {
    if (step < TOTAL_STEPS) setStep((s) => s + 1);
    else handleSubmit();
  };

  const handleBack = () => {
    if (step > 1) setStep((s) => s - 1);
    else navigation.goBack();
  };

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

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!matchId) {
      Alert.alert(t('common.error'), t('successStories.noMatchId'));
      return;
    }
    setSubmitting(true);
    try {
      const story = await createSuccessStory({
        matchId,
        title: title.trim(),
        description: description.trim() || undefined,
        photos: [],
        litterCount,
        birthDate: birthDate || undefined,
      });

      const uploadedUrls = await Promise.all(
        photos.map((uri, i) => uploadSuccessStoryPhoto(uri, story.id, i))
      );

      Alert.alert(
        t('successStories.submitted'),
        t('successStories.pending'),
        [{ text: 'OK', onPress: () => navigation.navigate('SuccessStories') }]
      );
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBack}
            accessibilityLabel={t('common.back')}
            accessibilityRole="button"
            style={styles.backBtn}
          >
            <ChevronLeft size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('successStories.createTitle')}</Text>
          <View style={styles.backBtn} />
        </View>

        <View style={styles.progress}>
          <ProgressBar current={step} total={TOTAL_STEPS} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scroll, isTablet && styles.scrollTablet]}
          keyboardShouldPersistTaps="handled"
        >
          {step === 1 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>{t('successStories.step1')}</Text>
              <Text style={styles.label}>{t('successStories.storyTitle')}</Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder={t('successStories.storyTitlePlaceholder')}
                placeholderTextColor={colors.textMuted}
                maxLength={80}
                accessibilityLabel={t('successStories.storyTitle')}
              />
              <Text style={styles.label}>{t('successStories.description')}</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder={t('successStories.descriptionPlaceholder')}
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={5}
                maxLength={500}
                textAlignVertical="top"
                accessibilityLabel={t('successStories.description')}
              />
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>{t('successStories.step2')}</Text>

              <Text style={styles.label}>{t('successStories.litterCountLabel')}</Text>
              <View style={styles.counterRow}>
                <TouchableOpacity
                  onPress={() => setLitterCount((c) => Math.max(1, c - 1))}
                  style={styles.counterBtn}
                  accessibilityLabel="-"
                  accessibilityRole="button"
                >
                  <Text style={styles.counterBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.counterValue}>{litterCount}</Text>
                <TouchableOpacity
                  onPress={() => setLitterCount((c) => Math.min(20, c + 1))}
                  style={styles.counterBtn}
                  accessibilityLabel="+"
                  accessibilityRole="button"
                >
                  <Text style={styles.counterBtnText}>+</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>{t('successStories.birthDateLabel')}</Text>
              <TextInput
                style={styles.input}
                value={birthDate}
                onChangeText={setBirthDate}
                placeholder="GG/AA/YYYY"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                maxLength={10}
                accessibilityLabel={t('successStories.birthDateLabel')}
              />
            </View>
          )}

          {step === 3 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>{t('successStories.step3')}</Text>
              <Text style={styles.stepHint}>{t('successStories.addPhotos')}</Text>

              <View style={styles.photosGrid}>
                {photos.map((uri, i) => (
                  <View key={i} style={styles.photoThumb}>
                    <Image source={{ uri }} style={styles.thumbImg} contentFit="cover" />
                    <TouchableOpacity
                      style={styles.removePhotoBtn}
                      onPress={() => removePhoto(i)}
                      accessibilityLabel={t('common.remove')}
                      accessibilityRole="button"
                    >
                      <X size={12} color={colors.white} />
                    </TouchableOpacity>
                  </View>
                ))}

                {photos.length < 5 && (
                  <TouchableOpacity
                    style={styles.addPhotoBtn}
                    onPress={pickPhoto}
                    accessibilityLabel={t('successStories.addPhotos')}
                    accessibilityRole="button"
                  >
                    <Camera size={24} color={colors.textMuted} />
                    <Text style={styles.addPhotoText}>{t('stories.fromGallery')}</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Button
            label={step < TOTAL_STEPS ? t('common.next') : t('successStories.submitForReview')}
            onPress={handleNext}
            disabled={!canNext || submitting}
            loading={submitting}
            variant="primary"
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: rs(18), fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  progress: { marginHorizontal: 20, marginBottom: 8 },
  scroll: { padding: 20, gap: 16 },
  scrollTablet: { maxWidth: 560, alignSelf: 'center', width: '100%' },
  stepContent: { gap: 16 },
  stepTitle: { fontSize: rs(20), fontWeight: '800', color: colors.textPrimary },
  stepHint: { fontSize: rs(13), color: colors.textSecondary },
  label: { fontSize: rs(14), fontWeight: '600', color: colors.textPrimary },
  input: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: rs(15),
    color: colors.textPrimary,
    ...shadow.soft,
  },
  textArea: { height: 120 },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  counterBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: `${colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: { fontSize: rs(22), color: colors.primary, fontWeight: '700' },
  counterValue: { fontSize: rs(28), fontWeight: '800', color: colors.textPrimary, minWidth: 40, textAlign: 'center' },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  photoThumb: {
    width: 90,
    height: 90,
    borderRadius: radius.md,
    overflow: 'hidden',
    position: 'relative',
  },
  thumbImg: { width: '100%', height: '100%' },
  removePhotoBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoBtn: {
    width: 90,
    height: 90,
    borderRadius: radius.md,
    backgroundColor: colors.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
    gap: 4,
  },
  addPhotoText: { fontSize: rs(10), color: colors.textMuted, textAlign: 'center' },
  footer: { padding: 20, paddingTop: 8 },
});
