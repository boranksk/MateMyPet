import React from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { User } from 'lucide-react-native';
import { colors } from '../../../theme/colors';
import { rs } from '../../../hooks/useResponsive';
import { radius } from '../../../theme/spacing';
import { pickImage } from '../../../utils/image';

interface OwnerData {
  displayName: string;
  city: string;
  bio: string;
  avatarUri: string | null;
}

interface Step5Props {
  data: OwnerData;
  onChange: (data: Partial<OwnerData>) => void;
  errors: Partial<Record<keyof OwnerData, string>>;
}

export const Step5Owner: React.FC<Step5Props> = ({ data, onChange, errors }) => {
  const { t } = useTranslation();

  const handleAvatarPick = async () => {
    const uri = await pickImage();
    if (uri) onChange({ avatarUri: uri });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.avatarBtn} onPress={handleAvatarPick} accessibilityLabel={t('wizard.uploadOwnerPhoto')}>
          {data.avatarUri ? (
            <Image source={{ uri: data.avatarUri }} style={styles.avatar} contentFit="cover" />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <User size={40} color={colors.textMuted} />
            </View>
          )}
          <View style={styles.avatarBadge}>
            <Text style={styles.avatarBadgeText}>Fotoğraf Ekle</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.field}>
          <Text style={styles.label}>{t('wizard.displayName')} *</Text>
          <TextInput
            style={[styles.input, errors.displayName ? styles.inputError : null]}
            value={data.displayName}
            onChangeText={(v) => onChange({ displayName: v })}
            placeholder={t('wizard.displayNamePlaceholder')}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t('wizard.displayName')}
          />
          {errors.displayName && <Text style={styles.errorText}>{errors.displayName}</Text>}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>{t('wizard.city')}</Text>
          <TextInput
            style={styles.input}
            value={data.city}
            onChangeText={(v) => onChange({ city: v })}
            placeholder={t('wizard.cityPlaceholder')}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t('wizard.city')}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>{t('wizard.bio')}</Text>
          <TextInput
            style={[styles.input, styles.bioInput]}
            value={data.bio}
            onChangeText={(v) => onChange({ bio: v })}
            placeholder={t('wizard.bioPlaceholder')}
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            accessibilityLabel={t('wizard.bio')}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40, gap: 20 },
  avatarBtn: { alignSelf: 'center', marginBottom: 8 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  avatarBadge: {
    marginTop: 8,
    alignSelf: 'center',
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  avatarBadgeText: { color: colors.primary, fontSize: rs(13), fontWeight: '600' },
  field: { gap: 6 },
  label: { fontSize: rs(14), fontWeight: '600', color: colors.textPrimary },
  input: {
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 16,
    fontSize: rs(15),
    color: colors.textPrimary,
    backgroundColor: colors.white,
  },
  inputError: { borderColor: colors.danger },
  errorText: { fontSize: rs(12), color: colors.danger },
  bioInput: { height: 120, paddingTop: 14 },
});
