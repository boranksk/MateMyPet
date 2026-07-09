import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { PersonalityTag } from '../../../types/database';
import { colors } from '../../../theme/colors';
import { rs } from '../../../hooks/useResponsive';
import { radius } from '../../../theme/spacing';

const ALL_TAGS: PersonalityTag[] = [
  'playful', 'calm', 'energetic', 'shy', 'social', 'stubborn', 'gentle', 'protective',
  'talkative', 'explorer', 'attentionSeeker', 'princess', 'king', 'curious', 'naughty',
];

const MAX_TAGS = 5;

interface Step3Props {
  selected: PersonalityTag[];
  onChange: (tags: PersonalityTag[]) => void;
  bio: string;
  onBioChange: (bio: string) => void;
}

export const Step3Personality: React.FC<Step3Props> = ({ selected, onChange, bio, onBioChange }) => {
  const { t } = useTranslation();

  const toggle = (tag: PersonalityTag) => {
    if (selected.includes(tag)) {
      onChange(selected.filter((t) => t !== tag));
    } else if (selected.length < MAX_TAGS) {
      onChange([...selected, tag]);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.hint}>{t('wizard.personalityHint')}</Text>
        <View style={styles.tags}>
          {ALL_TAGS.map((tag) => {
            const active = selected.includes(tag);
            const disabled = !active && selected.length >= MAX_TAGS;
            return (
              <TouchableOpacity
                key={tag}
                style={[styles.tag, active && styles.tagActive, disabled && styles.tagDisabled]}
                onPress={() => toggle(tag)}
                disabled={disabled}
                accessibilityLabel={t(`wizard.${tag}`)}
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.tagText, active && styles.tagTextActive, disabled && styles.tagTextDisabled]}>
                  {t(`wizard.${tag}`)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.counter}>{selected.length}/{MAX_TAGS}</Text>

        <View style={styles.bioField}>
          <Text style={styles.bioLabel}>{t('wizard.bio')}</Text>
          <TextInput
            style={styles.bioInput}
            defaultValue={bio}
            onChangeText={onBioChange}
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
  container: { padding: 20, paddingBottom: 40 },
  hint: { fontSize: rs(14), color: colors.textSecondary, marginBottom: 20, lineHeight: rs(20) },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tag: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    minHeight: 44,
    justifyContent: 'center',
  },
  tagActive: { borderColor: colors.primary, backgroundColor: `${colors.primary}20` },
  tagDisabled: { opacity: 0.4 },
  tagText: { fontSize: rs(15), color: colors.textSecondary, fontWeight: '500' },
  tagTextActive: { color: colors.primary, fontWeight: '700' },
  tagTextDisabled: { color: colors.textMuted },
  counter: { marginTop: 20, fontSize: rs(13), color: colors.textMuted, textAlign: 'right' },
  bioField: { marginTop: 8, gap: 6 },
  bioLabel: { fontSize: rs(14), fontWeight: '600', color: colors.textPrimary },
  bioInput: {
    height: 120,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingTop: 14,
    fontSize: rs(15),
    color: colors.textPrimary,
    backgroundColor: colors.white,
  },
});
