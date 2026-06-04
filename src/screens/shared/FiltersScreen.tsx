import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { usePetStore } from '../../store/petStore';
import { SwipeFilters } from '../../types/app';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';
import { Button } from '../../components/common/Button';

interface FiltersScreenProps {
  onApply: () => void;
}

const SPECIES_OPTIONS = ['dog', 'cat', 'rabbit', 'bird', 'other'];
const SIZE_OPTIONS = ['small', 'medium', 'large'];

export const FiltersScreen: React.FC<FiltersScreenProps> = ({ onApply }) => {
  const { t } = useTranslation();
  const { filters, setFilters, resetFilters } = usePetStore();
  const [local, setLocal] = useState<SwipeFilters>({ ...filters });

  const toggleSpecies = (s: string) => {
    setLocal((prev) => ({
      ...prev,
      species: prev.species.includes(s) ? prev.species.filter((x) => x !== s) : [...prev.species, s],
    }));
  };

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
    setLocal({ species: [], gender: null, minAge: 0, maxAge: 15, maxDistance: 50, sizes: [], verifiedOnly: false });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('filters.title')}</Text>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t('filters.species')}</Text>
          <View style={styles.chips}>
            {SPECIES_OPTIONS.map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, local.species.includes(s) && styles.chipActive]}
                onPress={() => toggleSpecies(s)}
                accessibilityLabel={t(`wizard.${s}`)}
              >
                <Text style={[styles.chipText, local.species.includes(s) && styles.chipTextActive]}>
                  {t(`wizard.${s}`)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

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

        <View style={styles.toggleRow}>
          <Text style={styles.sectionLabel}>{t('filters.verifiedOnly')}</Text>
          <Switch
            value={local.verifiedOnly}
            onValueChange={(v) => setLocal((p) => ({ ...p, verifiedOnly: v }))}
            trackColor={{ false: colors.border, true: colors.primary }}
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
