import React from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { PetSpecies, PetGender, PetSize } from '../../../types/database';
import { colors } from '../../../theme/colors';
import { rs } from '../../../hooks/useResponsive';
import { radius } from '../../../theme/spacing';

interface WizardData {
  name: string;
  species: PetSpecies | '';
  breed: string;
  dob: string;
  gender: PetGender | '';
  size: PetSize | '';
}

interface Step1Props {
  data: WizardData;
  onChange: (data: Partial<WizardData>) => void;
  errors: Partial<Record<keyof WizardData, string>>;
}

const SPECIES: { value: PetSpecies; key: string }[] = [
  { value: 'dog', key: 'wizard.dog' },
  { value: 'cat', key: 'wizard.cat' },
  { value: 'rabbit', key: 'wizard.rabbit' },
  { value: 'bird', key: 'wizard.bird' },
  { value: 'other', key: 'wizard.other' },
];
const GENDERS: { value: PetGender; key: string }[] = [
  { value: 'male', key: 'wizard.male' },
  { value: 'female', key: 'wizard.female' },
];
const SIZES: { value: PetSize; key: string }[] = [
  { value: 'small', key: 'wizard.small' },
  { value: 'medium', key: 'wizard.medium' },
  { value: 'large', key: 'wizard.large' },
];

export const Step1Basic: React.FC<Step1Props> = ({ data, onChange, errors }) => {
  const { t } = useTranslation();

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.field}>
        <Text style={styles.label}>{t('wizard.petName')} *</Text>
        <TextInput
          style={[styles.input, errors.name ? styles.inputError : null]}
          value={data.name}
          onChangeText={(v) => onChange({ name: v })}
          placeholder={t('wizard.petNamePlaceholder')}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={t('wizard.petName')}
        />
        {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{t('wizard.species')} *</Text>
        <View style={styles.chips}>
          {SPECIES.map((s) => (
            <TouchableOpacity
              key={s.value}
              style={[styles.chip, data.species === s.value && styles.chipActive]}
              onPress={() => onChange({ species: s.value })}
              accessibilityLabel={t(s.key)}
            >
              <Text style={[styles.chipText, data.species === s.value && styles.chipTextActive]}>
                {t(s.key)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.species && <Text style={styles.errorText}>{errors.species}</Text>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{t('wizard.breed')}</Text>
        <TextInput
          style={styles.input}
          value={data.breed}
          onChangeText={(v) => onChange({ breed: v })}
          placeholder={t('wizard.breedPlaceholder')}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={t('wizard.breed')}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{t('wizard.dateOfBirth')}</Text>
        <TextInput
          style={styles.input}
          value={data.dob}
          onChangeText={(v) => onChange({ dob: v })}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colors.textMuted}
          keyboardType="numeric"
          accessibilityLabel={t('wizard.dateOfBirth')}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{t('wizard.gender')} *</Text>
        <View style={styles.chips}>
          {GENDERS.map((g) => (
            <TouchableOpacity
              key={g.value}
              style={[styles.chip, data.gender === g.value && styles.chipActive]}
              onPress={() => onChange({ gender: g.value })}
              accessibilityLabel={t(g.key)}
            >
              <Text style={[styles.chipText, data.gender === g.value && styles.chipTextActive]}>
                {t(g.key)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.gender && <Text style={styles.errorText}>{errors.gender}</Text>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{t('wizard.size')} *</Text>
        <View style={styles.chips}>
          {SIZES.map((s) => (
            <TouchableOpacity
              key={s.value}
              style={[styles.chip, data.size === s.value && styles.chipActive]}
              onPress={() => onChange({ size: s.value })}
              accessibilityLabel={t(s.key)}
            >
              <Text style={[styles.chipText, data.size === s.value && styles.chipTextActive]}>
                {t(s.key)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.size && <Text style={styles.errorText}>{errors.size}</Text>}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, gap: 20, paddingBottom: 40 },
  field: { gap: 8 },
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
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    minHeight: 44,
    justifyContent: 'center',
  },
  chipActive: { borderColor: colors.primary, backgroundColor: `${colors.primary}15` },
  chipText: { fontSize: rs(14), color: colors.textSecondary, fontWeight: '500' },
  chipTextActive: { color: colors.primary, fontWeight: '700' },
});
