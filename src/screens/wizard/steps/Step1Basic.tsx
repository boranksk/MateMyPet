import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Modal, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import DateTimePicker, { DateTimePickerChangeEvent } from '@react-native-community/datetimepicker';
import { Calendar } from 'lucide-react-native';
import { PetSpecies, PetGender, PetSize } from '../../../types/database';
import { PRIMARY_SPECIES, SECONDARY_SPECIES, getSpeciesDef } from '../../../data/species';
import { colors } from '../../../theme/colors';
import { rs } from '../../../hooks/useResponsive';
import { radius } from '../../../theme/spacing';
import { formatDate } from '../../../utils/date';
import { Button } from '../../../components/common/Button';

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

const GENDERS: { value: PetGender; key: string }[] = [
  { value: 'male', key: 'wizard.male' },
  { value: 'female', key: 'wizard.female' },
];
const SIZES: { value: PetSize; key: string }[] = [
  { value: 'small', key: 'wizard.small' },
  { value: 'medium', key: 'wizard.medium' },
  { value: 'large', key: 'wizard.large' },
];

const today = new Date();
const MIN_DATE = new Date(today.getFullYear() - 30, today.getMonth(), today.getDate());
const DEFAULT_DATE = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());

export const Step1Basic: React.FC<Step1Props> = ({ data, onChange, errors }) => {
  const { t, i18n } = useTranslation();
  const [showPicker, setShowPicker] = useState(false);
  const [tempDate, setTempDate] = useState<Date>(data.dob ? new Date(data.dob) : DEFAULT_DATE);
  const [showMoreSpecies, setShowMoreSpecies] = useState(
    () => !!data.species && SECONDARY_SPECIES.some((s) => s.key === data.species)
  );

  const speciesDef = data.species ? getSpeciesDef(data.species) : undefined;
  const breedOptions = speciesDef && speciesDef.breeds.length > 0 ? speciesDef.breeds : [];
  const [customBreed, setCustomBreed] = useState(
    () => !!data.breed && breedOptions.length > 0 && !breedOptions.includes(data.breed)
  );

  const selectSpecies = (value: PetSpecies) => {
    setCustomBreed(false);
    onChange({ species: value, breed: '' });
  };

  const selectOtherBreed = () => {
    if (!customBreed) onChange({ breed: '' });
    setCustomBreed(true);
  };

  const openPicker = () => {
    setTempDate(data.dob ? new Date(data.dob) : DEFAULT_DATE);
    setShowPicker(true);
  };

  const commitDate = (date: Date) => onChange({ dob: date.toISOString().split('T')[0] });

  const handleAndroidChange = (_event: DateTimePickerChangeEvent, selectedDate: Date) => {
    setShowPicker(false);
    commitDate(selectedDate);
  };

  const handleIosChange = (_event: DateTimePickerChangeEvent, selectedDate: Date) => {
    setTempDate(selectedDate);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.field}>
        <Text style={styles.label}>{t('wizard.petName')} *</Text>
        <TextInput
          style={[styles.input, errors.name ? styles.inputError : null]}
          defaultValue={data.name}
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
          {PRIMARY_SPECIES.map((s) => (
            <TouchableOpacity
              key={s.key}
              style={[styles.chip, data.species === s.key && styles.chipActive]}
              onPress={() => selectSpecies(s.key)}
              accessibilityLabel={t(`wizard.${s.key}`)}
            >
              <Text style={[styles.chipText, data.species === s.key && styles.chipTextActive]}>
                {t(`wizard.${s.key}`)}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={[styles.chip, showMoreSpecies && styles.chipActive]}
            onPress={() => setShowMoreSpecies((v) => !v)}
            accessibilityLabel={t('wizard.moreSpeciesButton')}
          >
            <Text style={[styles.chipText, showMoreSpecies && styles.chipTextActive]}>
              {t('wizard.moreSpeciesButton')}
            </Text>
          </TouchableOpacity>
        </View>

        {showMoreSpecies && (
          <View style={styles.secondaryList}>
            {SECONDARY_SPECIES.map((s) => (
              <TouchableOpacity
                key={s.key}
                style={[styles.secondaryRow, data.species === s.key && styles.secondaryRowActive]}
                onPress={() => selectSpecies(s.key)}
                accessibilityLabel={t(`wizard.${s.key}`)}
              >
                <Text style={[styles.secondaryRowText, data.species === s.key && styles.secondaryRowTextActive]}>
                  {t(`wizard.${s.key}`)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        {errors.species && <Text style={styles.errorText}>{errors.species}</Text>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>
          {t('wizard.breed')}
          {speciesDef && !speciesDef.crossbreedable ? ' *' : ''}
        </Text>
        {breedOptions.length > 0 ? (
          <>
            <View style={styles.chips}>
              {breedOptions.map((b) => (
                <TouchableOpacity
                  key={b}
                  style={[styles.chip, !customBreed && data.breed === b && styles.chipActive]}
                  onPress={() => {
                    setCustomBreed(false);
                    onChange({ breed: b });
                  }}
                  accessibilityLabel={t(`wizard.breeds.${b}`)}
                >
                  <Text style={[styles.chipText, !customBreed && data.breed === b && styles.chipTextActive]}>
                    {t(`wizard.breeds.${b}`)}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={[styles.chip, customBreed && styles.chipActive]}
                onPress={selectOtherBreed}
                accessibilityLabel={t('wizard.breeds.other')}
              >
                <Text style={[styles.chipText, customBreed && styles.chipTextActive]}>
                  {t('wizard.breeds.other')}
                </Text>
              </TouchableOpacity>
            </View>
            {customBreed && (
              <TextInput
                style={[styles.input, styles.customBreedInput]}
                defaultValue={data.breed}
                onChangeText={(v) => onChange({ breed: v })}
                placeholder={t('wizard.breedPlaceholder')}
                placeholderTextColor={colors.textMuted}
                accessibilityLabel={t('wizard.breed')}
              />
            )}
          </>
        ) : (
          <TextInput
            style={styles.input}
            defaultValue={data.breed}
            onChangeText={(v) => onChange({ breed: v })}
            placeholder={t('wizard.breedPlaceholder')}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t('wizard.breed')}
          />
        )}
        {errors.breed && <Text style={styles.errorText}>{errors.breed}</Text>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{t('wizard.dateOfBirth')}</Text>
        <TouchableOpacity
          style={[styles.input, styles.dateInput]}
          onPress={openPicker}
          accessibilityLabel={t('wizard.dateOfBirth')}
          accessibilityRole="button"
        >
          <Text style={data.dob ? styles.dateText : styles.datePlaceholder}>
            {data.dob ? formatDate(data.dob, i18n.language) : t('wizard.selectDate')}
          </Text>
          <Calendar size={20} color={colors.textSecondary} />
        </TouchableOpacity>

        {showPicker && Platform.OS === 'android' && (
          <DateTimePicker
            value={tempDate}
            mode="date"
            display="default"
            maximumDate={today}
            minimumDate={MIN_DATE}
            onValueChange={handleAndroidChange}
            onDismiss={() => setShowPicker(false)}
          />
        )}

        {Platform.OS === 'ios' && (
          <Modal visible={showPicker} transparent animationType="slide" onRequestClose={() => setShowPicker(false)}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <DateTimePicker
                  value={tempDate}
                  mode="date"
                  display="spinner"
                  maximumDate={today}
                  minimumDate={MIN_DATE}
                  onValueChange={handleIosChange}
                />
                <Button
                  label={t('common.done')}
                  onPress={() => {
                    commitDate(tempDate);
                    setShowPicker(false);
                  }}
                />
              </View>
            </View>
          </Modal>
        )}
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
  customBreedInput: { marginTop: 8 },
  errorText: { fontSize: rs(12), color: colors.danger },
  dateInput: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dateText: { fontSize: rs(15), color: colors.textPrimary },
  datePlaceholder: { fontSize: rs(15), color: colors.textMuted },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.overlay },
  modalContent: { backgroundColor: colors.white, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: 20, gap: 16 },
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
  secondaryList: { gap: 8, marginTop: 12 },
  secondaryRow: {
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    gap: 4,
  },
  secondaryRowActive: { borderColor: colors.primary, backgroundColor: `${colors.primary}15` },
  secondaryRowText: { fontSize: rs(14), color: colors.textSecondary, fontWeight: '600' },
  secondaryRowTextActive: { color: colors.primary, fontWeight: '700' },
});
