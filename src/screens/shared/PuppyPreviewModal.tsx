import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { X, Share2, RefreshCw } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { Pet } from '../../types/database';
import { getPetById } from '../../api/pets';
import { analyzeBreedCompatibility, BreedAnalysis } from '../../api/ai';
import { sharePuppyPreview } from '../../utils/share';
import { colors } from '../../theme/colors';
import { rs, wp } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

type RouteType = RouteProp<RootStackParamList, 'PuppyPreview'>;

const PHOTO_SIZE = (wp(100) - 40 - 20) / 2;

export const PuppyPreviewModal: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute<RouteType>();
  const { pet1Id, pet2Id } = route.params;

  const [pet1, setPet1] = useState<Pet | null>(null);
  const [pet2, setPet2] = useState<Pet | null>(null);
  const [analysis, setAnalysis] = useState<BreedAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [p1, p2] = await Promise.all([getPetById(pet1Id), getPetById(pet2Id)]);
      if (!p1 || !p2) throw new Error('Pet not found');
      setPet1(p1);
      setPet2(p2);
      const result = await analyzeBreedCompatibility(p1, p2);
      setAnalysis(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('errors.unknownError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [pet1Id, pet2Id]);

  const handleShare = () => {
    if (!analysis || !pet1 || !pet2) return;
    sharePuppyPreview(pet1.name, pet2.name, analysis.description, t).catch(() => {});
  };

  const handleClose = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{t('puppyPreview.title')}</Text>
        <TouchableOpacity
          onPress={handleClose}
          accessibilityLabel={t('common.cancel')}
          accessibilityRole="button"
        >
          <X size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>{t('puppyPreview.generating')}</Text>
          <Text style={styles.loadingEmoji}>🐾 🧬 🐾</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={load}
            accessibilityLabel={t('puppyPreview.tryAgain')}
            accessibilityRole="button"
          >
            <RefreshCw size={16} color={colors.primary} />
            <Text style={styles.retryText}>{t('puppyPreview.tryAgain')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Parent photos */}
          <View style={styles.parentsRow}>
            <View style={styles.parentBox}>
              {pet1?.photos[0] ? (
                <Image
                  source={{ uri: pet1.photos[0] }}
                  style={styles.parentPhoto}
                  contentFit="cover"
                  accessibilityLabel={pet1.name}
                />
              ) : (
                <View style={[styles.parentPhoto, styles.photoPlaceholder]} />
              )}
              <Text style={styles.parentName} numberOfLines={1}>{pet1?.name}</Text>
            </View>

            <View style={styles.plusWrapper}>
              <Text style={styles.plus}>{t('puppyPreview.plus')}</Text>
            </View>

            <View style={styles.parentBox}>
              {pet2?.photos[0] ? (
                <Image
                  source={{ uri: pet2.photos[0] }}
                  style={styles.parentPhoto}
                  contentFit="cover"
                  accessibilityLabel={pet2?.name}
                />
              ) : (
                <View style={[styles.parentPhoto, styles.photoPlaceholder]} />
              )}
              <Text style={styles.parentName} numberOfLines={1}>{pet2?.name}</Text>
            </View>
          </View>

          {/* AI analysis result */}
          {analysis && (
            <View style={styles.resultCard}>
              {/* Preview illustration placeholder */}
              <View style={styles.previewIllustration}>
                <Text style={styles.previewEmoji}>🐶</Text>
                <Text style={styles.previewLabel}>{t('puppyPreview.result')}</Text>
              </View>

              {/* Description */}
              <Text style={styles.description}>{analysis.description}</Text>

              {/* Characteristics */}
              {analysis.characteristics.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>{t('puppyPreview.characteristics')}</Text>
                  {analysis.characteristics.map((c, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <Text style={styles.bullet}>•</Text>
                      <Text style={styles.bulletText}>{c}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Colors */}
              {analysis.possibleColors.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>{t('puppyPreview.possibleColors')}</Text>
                  <View style={styles.colorTags}>
                    {analysis.possibleColors.map((color, i) => (
                      <View key={i} style={styles.colorTag}>
                        <Text style={styles.colorTagText}>{color}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Size */}
              {analysis.estimatedSize ? (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>{t('puppyPreview.estimatedSize')}</Text>
                  <Text style={styles.estimatedSize}>{analysis.estimatedSize}</Text>
                </View>
              ) : null}

              {/* Watermark */}
              <Text style={styles.watermark}>{t('puppyPreview.watermark')}</Text>
            </View>
          )}

          {/* Share button */}
          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShare}
            accessibilityLabel={t('puppyPreview.share')}
            accessibilityRole="button"
          >
            <Share2 size={18} color={colors.card} />
            <Text style={styles.shareButtonText}>{t('puppyPreview.share')}</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { fontSize: rs(17), fontWeight: '800', color: colors.textPrimary },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  loadingText: { fontSize: rs(15), color: colors.textSecondary, fontWeight: '600' },
  loadingEmoji: { fontSize: rs(28), letterSpacing: 8 },
  errorContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  errorText: { fontSize: rs(15), color: colors.danger, textAlign: 'center' },
  retryBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  retryText: { fontSize: rs(15), color: colors.primary, fontWeight: '600' },
  scroll: { padding: 20, gap: 20 },
  parentsRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  parentBox: { flex: 1, alignItems: 'center', gap: 8 },
  parentPhoto: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  photoPlaceholder: { backgroundColor: colors.inputBg },
  parentName: {
    fontSize: rs(13),
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  plusWrapper: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: { fontSize: rs(24), fontWeight: '800', color: colors.textMuted },
  resultCard: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: 20,
    gap: 16,
    ...shadow.medium,
  },
  previewIllustration: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    backgroundColor: `${colors.primary}08`,
    borderRadius: radius.lg,
    gap: 8,
  },
  previewEmoji: { fontSize: rs(56) },
  previewLabel: {
    fontSize: rs(13),
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  description: {
    fontSize: rs(15),
    color: colors.textPrimary,
    lineHeight: rs(23),
    fontWeight: '500',
  },
  section: { gap: 8 },
  sectionTitle: { fontSize: rs(13), fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8 },
  bulletRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  bullet: { fontSize: rs(16), color: colors.primary, lineHeight: rs(22) },
  bulletText: { flex: 1, fontSize: rs(14), color: colors.textPrimary, lineHeight: rs(22) },
  colorTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  colorTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: `${colors.secondary}15`,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: `${colors.secondary}30`,
  },
  colorTagText: { fontSize: rs(13), color: colors.secondary, fontWeight: '600' },
  estimatedSize: { fontSize: rs(15), color: colors.textPrimary, fontWeight: '600' },
  watermark: {
    fontSize: rs(11),
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    height: 52,
    ...shadow.soft,
  },
  shareButtonText: { fontSize: rs(16), fontWeight: '700', color: colors.card },
});
