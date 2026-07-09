import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { usePetStore } from '../../store/petStore';
import { SwipeFilters } from '../../types/app';
import { getSpeciesDef } from '../../data/species';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';
import { Button } from '../../components/common/Button';

interface FiltersScreenProps {
  onApply: () => void;
}

const SIZE_OPTIONS = ['small', 'medium', 'large'];
const DISTANCE_OPTIONS = [10, 25, 50, 100, 250];

export const FiltersScreen: React.FC<FiltersScreenProps> = ({ onApply }) => {
  const { t } = useTranslation();
  const { activePet, filters, setFilters, resetFilters } = usePetStore();
  const [local, setLocal] = useState<SwipeFilters>({ ...filters });

  const speciesDef = activePet ? getSpeciesDef(activePet.species) : undefined;
  const breedOptions = speciesDef && speciesDef.crossbreedable ? speciesDef.breeds : [];

  const toggleSize = (s: string) => {
    setLocal((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(s) ? prev.sizes.filter((x) => x !== s) : [...prev.sizes, s],
    }));
  };

  const handleApply = () => {
    setFilters(local);
    onApply();
  };

  const handleReset = () => {
    resetFilters();
    setLocal({ breed: null, gender: null, minAge: 0, maxAge: 15, maxDistance: 50, sizes: [], verifiedOnly: false });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('filters.title')}</Text>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {breedOptions.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t('filters.breed')}</Text>
            <View style={styles.chips}>
              <TouchableOpacity
                style={[styles.chip, local.breed === null && styles.chipActive]}
                onPress={() => setLocal((p) => ({ ...p, breed: null }))}
                accessibilityLabel={t('filters.anyBreed')}
              >
                <Text style={[styles.chipText, local.breed === null && styles.chipTextActive]}>
                  {t('filters.anyBreed')}
                </Text>
              </TouchableOpacity>
              {breedOptions.map((b) => (
                <TouchableOpacity
                  key={b}
                  style={[styles.chip, local.breed === b && styles.chipActive]}
                  onPress={() => setLocal((p) => ({ ...p, breed: b }))}
                  accessibilityLabel={t(`wizard.breeds.${b}`)}
                >
                  <Text style={[styles.chipText, local.breed === b && styles.chipTextActive]}>
                    {t(`wizard.breeds.${b}`)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : speciesDef && !speciesDef.crossbreedable ? (
          <Text style={styles.lockedHint}>{t('filters.breedLockedHint')}</Text>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t('filters.gender')}</Text>
          <View style={styles.chips}>
            {[null, 'male', 'female'].map((g) => (
              <TouchableOpacity
                key={g ?? 'any'}
                style={[styles.chip, local.gender === g && styles.chipActive]}
                onPress={() => setLocal((p) => ({ ...p, gender: g }))}
                accessibilityLabel={g ? t(`wizard.${g}`) : t('filters.anyGender')}
              >
                <Text style={[styles.chipText, local.gender === g && styles.chipTextActive]}>
                  {g ? t(`wizard.${g}`) : t('filters.anyGender')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t('filters.size')}</Text>
          <View style={styles.chips}>
            {SIZE_OPTIONS.map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, local.sizes.includes(s) && styles.chipActive]}
                onPress={() => toggleSize(s)}
                accessibilityLabel={t(`wizard.${s}`)}
              >
                <Text style={[styles.chipText, local.sizes.includes(s) && styles.chipTextActive]}>
                  {t(`wizard.${s}`)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t('filters.maxDistance')}</Text>
          <View style={styles.chips}>
            {DISTANCE_OPTIONS.map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.chip, local.maxDistance === d && styles.chipActive]}
                onPress={() => setLocal((p) => ({ ...p, maxDistance: d }))}
                accessibilityLabel={`${d} km`}
              >
                <Text style={[styles.chipText, local.maxDistance === d && styles.chipTextActive]}>
                  {d} km
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.toggleRow}>
          <Text style={styles.sectionLabel}>{t('filters.verifiedOnly')}</Text>
          <Switch
            value={local.verifiedOnly}
            onValueChange={(v) => setLocal((p) => ({ ...p, verifiedOnly: v }))}
            trackColor={{ false: colors.textMuted, true: colors.primary }}
            ios_backgroundColor={colors.textMuted}
            thumbColor={colors.white}
            accessibilityLabel={t('filters.verifiedOnly')}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button label={t('common.reset')} onPress={handleReset} variant="outline" style={styles.resetBtn} />
        <Button label={t('common.apply')} onPress={handleApply} style={styles.applyBtn} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: rs(20), fontWeight: '800', color: colors.textPrimary, marginBottom: 16 },
  scroll: { gap: 20, paddingBottom: 20 },
  section: { gap: 10 },
  sectionLabel: { fontSize: rs(14), fontWeight: '700', color: colors.textSecondary },
  lockedHint: { fontSize: rs(12), color: colors.textMuted, fontStyle: 'italic' },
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
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footer: { flexDirection: 'row', gap: 12, paddingTop: 16 },
  resetBtn: { flex: 1 },
  applyBtn: { flex: 2 },
});
