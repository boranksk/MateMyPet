import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { ChevronLeft, Camera } from 'lucide-react-native';
import { usePetStore } from '../../store/petStore';
import { Button } from '../../components/common/Button';
import { createStory } from '../../api/stories';
import { uploadPetStoryMedia } from '../../api/storage';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

const { width } = Dimensions.get('window');
const PREVIEW_SIZE = Math.min(width - 40, 360);

export const CreateStoryScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const activePet = usePetStore((s) => s.activePet);

  const [mediaUri, setMediaUri] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [caption, setCaption] = useState('');
  const [isPermanent, setIsPermanent] = useState(false);
  const [uploading, setUploading] = useState(false);

  const pickMedia = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsMultipleSelection: false,
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      setMediaUri(result.assets[0].uri);
      setMediaType(result.assets[0].type === 'video' ? 'video' : 'image');
    }
  };

  const handleSubmit = async () => {
    if (!activePet || !mediaUri) return;
    setUploading(true);
    try {
      const url = await uploadPetStoryMedia(activePet.owner_id, mediaUri, mediaType);
      await createStory({
        petId: activePet.id,
        mediaUrl: url,
        mediaType,
        caption: caption.trim() || undefined,
        isPermanent,
      });
      navigation.goBack();
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
            accessibilityLabel={t('common.back')}
            accessibilityRole="button"
          >
            <ChevronLeft size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('stories.create')}</Text>
          <View style={styles.backBtn} />
        </View>

        <View style={[styles.scroll, isTablet && styles.scrollTablet]}>
          {/* Media picker */}
          <TouchableOpacity
            style={styles.mediaPicker}
            onPress={pickMedia}
            accessibilityLabel={t('stories.selectMedia')}
            accessibilityRole="button"
          >
            {mediaUri ? (
              <Image
                source={{ uri: mediaUri }}
                style={styles.mediaPreview}
                contentFit="cover"
              />
            ) : (
              <View style={styles.mediaPlaceholder}>
                <Camera size={40} color={colors.textMuted} />
                <Text style={styles.mediaPlaceholderText}>{t('stories.fromGallery')}</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Caption */}
          <TextInput
            style={styles.captionInput}
            value={caption}
            onChangeText={setCaption}
            placeholder={t('stories.caption')}
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={200}
            accessibilityLabel={t('stories.caption')}
          />
          <Text style={styles.charCount}>{caption.length}/200</Text>

          {/* Permanent toggle */}
          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleLabel}>
                {isPermanent ? t('stories.permanent') : t('stories.temporary')}
              </Text>
              <Text style={styles.toggleSub}>
                {isPermanent ? '∞' : '24h'}
              </Text>
            </View>
            <Switch
              value={isPermanent}
              onValueChange={setIsPermanent}
              trackColor={{ false: colors.textMuted, true: `${colors.primary}80` }}
              ios_backgroundColor={colors.textMuted}
              thumbColor={isPermanent ? colors.primary : colors.white}
              accessibilityLabel={t('stories.permanent')}
            />
          </View>

          {uploading && (
            <View style={styles.uploadingRow}>
              <ActivityIndicator color={colors.primary} size="small" />
              <Text style={styles.uploadingText}>{t('stories.uploading')}</Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <Button
            label={t('stories.share')}
            onPress={handleSubmit}
            disabled={!mediaUri || uploading}
            loading={uploading}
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
  title: { flex: 1, fontSize: rs(18), fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  scroll: { flex: 1, padding: 20, gap: 16 },
  scrollTablet: { maxWidth: 560, alignSelf: 'center', width: '100%' },
  mediaPicker: {
    width: PREVIEW_SIZE,
    height: PREVIEW_SIZE * 1.2,
    alignSelf: 'center',
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.inputBg,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  mediaPreview: { width: '100%', height: '100%' },
  mediaPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  mediaPlaceholderText: { fontSize: rs(14), color: colors.textMuted },
  captionInput: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: rs(15),
    color: colors.textPrimary,
    height: 100,
    textAlignVertical: 'top',
    ...shadow.soft,
  },
  charCount: { fontSize: rs(11), color: colors.textMuted, alignSelf: 'flex-end' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: 14,
    justifyContent: 'space-between',
    ...shadow.soft,
  },
  toggleInfo: { gap: 2 },
  toggleLabel: { fontSize: rs(15), fontWeight: '600', color: colors.textPrimary },
  toggleSub: { fontSize: rs(12), color: colors.textSecondary },
  uploadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' },
  uploadingText: { fontSize: rs(14), color: colors.textSecondary },
  footer: { padding: 20, paddingTop: 8 },
});
