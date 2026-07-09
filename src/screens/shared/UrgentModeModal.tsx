import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Flame, X, Clock, MapPin, Zap } from 'lucide-react-native';
import { UrgentBadge } from '../../components/common/UrgentBadge';
import { activateUrgentMode, deactivateUrgentMode } from '../../api/pets';
import { usePets } from '../../hooks/usePets';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

interface Props {
  petId: string;
  isActive: boolean;
  visible: boolean;
  onClose: () => void;
}

export const UrgentModeModal: React.FC<Props> = ({ petId, isActive, visible, onClose }) => {
  const { t } = useTranslation();
  const { loadMyPets } = usePets();
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      if (isActive) {
        await deactivateUrgentMode(petId);
      } else {
        await activateUrgentMode(petId);
      }
      await loadMyPets();
      onClose();
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} accessibilityLabel={t('common.cancel')}>
            <X size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.iconRow}>
            <Flame size={40} color="#FF4500" />
          </View>

          <Text style={styles.title}>
            {isActive ? t('urgent.deactivate') : t('urgent.activate')}
          </Text>

          {!isActive && (
            <>
              <UrgentBadge size="large" />
              <Text style={styles.body}>{t('urgent.confirm')}</Text>
              <View style={styles.infoBox}>
                <View style={styles.infoLine}>
                  <Clock size={rs(14)} color={colors.textSecondary} strokeWidth={2} />
                  <Text style={styles.infoRow}>{t('urgent.duration')}</Text>
                </View>
                <View style={styles.infoLine}>
                  <MapPin size={rs(14)} color={colors.textSecondary} strokeWidth={2} />
                  <Text style={styles.infoRow}>{t('urgent.notification')}</Text>
                </View>
                <View style={styles.infoLine}>
                  <Zap size={rs(14)} color={colors.textSecondary} strokeWidth={2} />
                  <Text style={styles.infoRow}>{t('urgent.boost')}</Text>
                </View>
              </View>
            </>
          )}

          {isActive && (
            <Text style={styles.body}>{t('urgent.deactivateConfirm')}</Text>
          )}

          <TouchableOpacity
            style={[styles.confirmBtn, isActive && styles.confirmBtnDeactivate]}
            onPress={handleConfirm}
            disabled={loading}
            accessibilityLabel={isActive ? t('urgent.deactivate') : t('urgent.activate')}
            accessibilityRole="button"
          >
            {loading
              ? <ActivityIndicator color={colors.white} />
              : <Text style={styles.confirmBtnText}>
                  {isActive ? t('urgent.deactivate') : t('urgent.activate')}
                </Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={styles.cancelBtn} accessibilityRole="button">
            <Text style={styles.cancelText}>{t('common.cancel')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: 24,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: 14,
    ...shadow.strong,
  },
  closeBtn: { position: 'absolute', top: 16, right: 16, padding: 4 },
  iconRow: { marginTop: 8 },
  title: { fontSize: rs(20), fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  body: { fontSize: rs(14), color: colors.textSecondary, textAlign: 'center', lineHeight: rs(20) },
  infoBox: {
    backgroundColor: `${colors.primary}08`,
    borderRadius: radius.md,
    padding: 14,
    gap: 6,
    width: '100%',
  },
  infoLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoRow: { flex: 1, fontSize: rs(13), color: colors.textPrimary, lineHeight: rs(19) },
  confirmBtn: {
    backgroundColor: '#FF4500',
    borderRadius: radius.lg,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
  },
  confirmBtnDeactivate: { backgroundColor: colors.textMuted },
  confirmBtnText: { fontSize: rs(16), fontWeight: '700', color: colors.white },
  cancelBtn: { paddingVertical: 6 },
  cancelText: { fontSize: rs(14), color: colors.textMuted },
});
