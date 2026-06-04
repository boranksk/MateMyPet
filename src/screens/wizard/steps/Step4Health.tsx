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
  isVaccinated: boolean;
  isNeutered: boolean;
  vetCertificateUri: string | null;
}

interface Step4Props {
  data: HealthData;
  onChange: (data: Partial<HealthData>) => void;
}

export const Step4Health: React.FC<Step4Props> = ({ data, onChange }) => {
  const { t } = useTranslation();

  const handleCertUpload = async () => {
    const uri = await pickDocument();
    if (uri) onChange({ vetCertificateUri: uri });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.toggleRow}>
        <View style={styles.toggleInfo}>
          <Text style={styles.toggleLabel}>{t('wizard.vaccinated')}</Text>
          <Text style={styles.toggleSub}>Tüm aşıları yapılmış mı?</Text>
        </View>
        <Switch
          value={data.isVaccinated}
          onValueChange={(v) => onChange({ isVaccinated: v })}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.white}
          accessibilityLabel={t('wizard.vaccinated')}
        />
      </View>

      <View style={styles.divider} />

      <View style={styles.toggleRow}>
        <View style={styles.toggleInfo}>
          <Text style={styles.toggleLabel}>{t('wizard.neutered')}</Text>
          <Text style={styles.toggleSub}>Kısırlaştırma operasyonu geçirdi mi?</Text>
        </View>
        <Switch
          value={data.isNeutered}
          onValueChange={(v) => onChange({ isNeutered: v })}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.white}
          accessibilityLabel={t('wizard.neutered')}
        />
      </View>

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
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16 },
  toggleInfo: { flex: 1, gap: 2 },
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
