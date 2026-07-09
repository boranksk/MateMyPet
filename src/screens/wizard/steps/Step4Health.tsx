import React from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { Upload } from 'lucide-react-native';
import { colors } from '../../../theme/colors';
import { rs } from '../../../hooks/useResponsive';
import { radius } from '../../../theme/spacing';
import { pickDocument } from '../../../utils/image';

interface HealthData {
  vaccineKarma: boolean;
  vaccineKuduz: boolean;
  vaccineLosemi: boolean;
  isDewormed: boolean;
  isNeutered: boolean;
  vetCertificateUri: string | null;
}

interface Step4Props {
  data: HealthData;
  onChange: (data: Partial<HealthData>) => void;
}

const ToggleRow: React.FC<{
  label: string;
  sub: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}> = ({ label, sub, value, onValueChange }) => (
  <View style={styles.toggleRow}>
    <View style={styles.toggleInfo}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <Text style={styles.toggleSub}>{sub}</Text>
    </View>
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: colors.textMuted, true: colors.primary }}
      ios_backgroundColor={colors.textMuted}
      thumbColor={colors.white}
      accessibilityLabel={label}
    />
  </View>
);

export const Step4Health: React.FC<Step4Props> = ({ data, onChange }) => {
  const { t } = useTranslation();

  const handleCertUpload = async () => {
    const uri = await pickDocument();
    if (uri) onChange({ vetCertificateUri: uri });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.sectionLabel}>{t('wizard.vaccines')}</Text>

      <ToggleRow
        label={t('wizard.vaccineKarma')}
        sub={t('wizard.vaccineKarmaHint')}
        value={data.vaccineKarma}
        onValueChange={(v) => onChange({ vaccineKarma: v })}
      />
      <View style={styles.divider} />
      <ToggleRow
        label={t('wizard.vaccineKuduz')}
        sub={t('wizard.vaccineKuduzHint')}
        value={data.vaccineKuduz}
        onValueChange={(v) => onChange({ vaccineKuduz: v })}
      />
      <View style={styles.divider} />
      <ToggleRow
        label={t('wizard.vaccineLosemi')}
        sub={t('wizard.vaccineLosemiHint')}
        value={data.vaccineLosemi}
        onValueChange={(v) => onChange({ vaccineLosemi: v })}
      />

      <View style={styles.sectionGap} />

      <ToggleRow
        label={t('wizard.dewormed')}
        sub={t('wizard.dewormedHint')}
        value={data.isDewormed}
        onValueChange={(v) => onChange({ isDewormed: v })}
      />

      <View style={styles.divider} />

      <ToggleRow
        label={t('wizard.neutered')}
        sub={t('wizard.neuteredHint')}
        value={data.isNeutered}
        onValueChange={(v) => onChange({ isNeutered: v })}
      />

      <View style={styles.divider} />

      <View style={styles.certSection}>
        <Text style={styles.certLabel}>{t('wizard.vetCertificate')}</Text>
        <Text style={styles.certSub}>{t('common.optional')}</Text>
        <TouchableOpacity style={styles.uploadBtn} onPress={handleCertUpload} accessibilityLabel={t('wizard.uploadCertificate')}>
          {data.vetCertificateUri ? (
            <Image source={{ uri: data.vetCertificateUri }} style={styles.certPreview} contentFit="cover" />
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Upload size={28} color={colors.textMuted} />
              <Text style={styles.uploadText}>{t('wizard.uploadCertificate')}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40, gap: 0 },
  sectionLabel: { fontSize: rs(13), fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  sectionGap: { height: 16 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  toggleInfo: { flex: 1, gap: 2, paddingRight: 12 },
  toggleLabel: { fontSize: rs(16), fontWeight: '600', color: colors.textPrimary },
  toggleSub: { fontSize: rs(13), color: colors.textSecondary },
  divider: { height: 1, backgroundColor: colors.border },
  certSection: { marginTop: 24, gap: 8 },
  certLabel: { fontSize: rs(16), fontWeight: '600', color: colors.textPrimary },
  certSub: { fontSize: rs(13), color: colors.textSecondary },
  uploadBtn: {
    height: 140,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    overflow: 'hidden',
    marginTop: 8,
  },
  uploadPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  uploadText: { fontSize: rs(14), color: colors.textMuted },
  certPreview: { width: '100%', height: '100%' },
});
