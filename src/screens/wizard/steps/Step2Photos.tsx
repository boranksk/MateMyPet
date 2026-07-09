import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { Plus, X } from 'lucide-react-native';
import { colors } from '../../../theme/colors';
import { rs } from '../../../hooks/useResponsive';
import { radius } from '../../../theme/spacing';
import { pickImages } from '../../../utils/image';

const MAX_PHOTOS = 6;

interface Step2Props {
  photos: string[];
  onChange: (photos: string[]) => void;
}

export const Step2Photos: React.FC<Step2Props> = ({ photos, onChange }) => {
  const { t } = useTranslation();

  const handleAdd = async () => {
    if (photos.length >= MAX_PHOTOS) {
      Alert.alert('', t('wizard.maxPhotos'));
      return;
    }
    const uris = await pickImages(MAX_PHOTOS - photos.length);
    if (uris.length > 0) onChange([...photos, ...uris]);
  };

  const handleRemove = (idx: number) => {
    onChange(photos.filter((_, i) => i !== idx));
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.hint}>{t('wizard.photoHint')}</Text>
      <View style={styles.grid}>
        {photos.map((uri, idx) => (
          <View key={uri + idx} style={[styles.photoCard, idx === 0 && styles.mainPhoto]}>
            <Image source={{ uri }} style={styles.photo} contentFit="cover" accessibilityLabel={`Photo ${idx + 1}`} />
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => handleRemove(idx)}
              accessibilityLabel="Fotoğrafı sil"
            >
              <X size={14} color={colors.white} />
            </TouchableOpacity>
            {idx === 0 && (
              <View style={styles.mainBadge}>
                <Text style={styles.mainBadgeText}>Ana</Text>
              </View>
            )}
          </View>
        ))}
        {photos.length < MAX_PHOTOS && (
          <TouchableOpacity style={styles.addBtn} onPress={handleAdd} accessibilityLabel={t('wizard.addPhotos')}>
            <Plus size={32} color={colors.textMuted} />
            <Text style={styles.addText}>{t('wizard.addPhotos')}</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  hint: { fontSize: rs(14), color: colors.textSecondary, marginBottom: 16, lineHeight: rs(20) },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoCard: {
    width: 100,
    height: 130,
    borderRadius: radius.md,
    overflow: 'hidden',
    position: 'relative',
  },
  mainPhoto: { width: 210, height: 260 },
  photo: { width: '100%', height: '100%' },
  removeBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  mainBadgeText: { color: colors.white, fontSize: rs(11), fontWeight: '700' },
  addBtn: {
    width: 100,
    height: 130,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.inputBg,
  },
  addText: { fontSize: rs(12), color: colors.textMuted, textAlign: 'center' },
});
