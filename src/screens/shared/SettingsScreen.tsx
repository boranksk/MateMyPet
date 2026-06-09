import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react-native';
import i18n from '../../i18n';
import { signOut } from '../../api/auth';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

export const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();

  const toggleLanguage = () => {
    const next = i18n.language === 'tr' ? 'en' : 'tr';
    i18n.changeLanguage(next);
  };

  const handleLogout = () => {
    Alert.alert(t('auth.logout'), '', [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('auth.logout'), onPress: signOut, style: 'destructive' },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(t('auth.deleteAccount'), t('auth.deleteAccountConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('auth.deleteAccount'), style: 'destructive', onPress: () => {} },
    ]);
  };

  const Row: React.FC<{ label: string; children?: React.ReactNode; onPress?: () => void; danger?: boolean }> = ({ label, children, onPress, danger }) => (
    <TouchableOpacity style={styles.row} onPress={onPress} disabled={!onPress} accessibilityLabel={label}>
      <Text style={[styles.rowLabel, danger && styles.dangerText]}>{label}</Text>
      {children ?? <ChevronRight size={18} color={colors.textMuted} />}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.group}>
          <Row label={t('settings.language')}>
            <TouchableOpacity onPress={toggleLanguage} style={styles.langToggle} accessibilityLabel={t('settings.language')}>
              <Text style={styles.langText}>{i18n.language === 'tr' ? '🇹🇷 Türkçe' : '🇬🇧 English'}</Text>
            </TouchableOpacity>
          </Row>
        </View>

        <View style={styles.group}>
          <Row label={t('auth.logout')} onPress={handleLogout} danger />
          <Row label={t('auth.deleteAccount')} onPress={handleDeleteAccount} danger />
        </View>

        <View style={styles.group}>
          <View style={styles.legalSection}>
            <Text style={styles.legalTitle}>{t('legal.title')}</Text>
            <Text style={styles.legalText}>{t('legal.disclaimer')}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, gap: 24, paddingBottom: 40 },
  group: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: 'hidden', ...shadow.soft },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontSize: rs(15), color: colors.textPrimary, fontWeight: '500' },
  dangerText: { color: colors.danger },
  langToggle: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: colors.inputBg, borderRadius: radius.md },
  langText: { fontSize: rs(14), fontWeight: '600', color: colors.textPrimary },
  legalSection: { padding: 16, gap: 8 },
  legalTitle: { fontSize: rs(13), fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  legalText: { fontSize: rs(12), color: colors.textMuted, lineHeight: rs(18) },
});
