import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ban } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { signOut } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/common/Button';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';

export const BannedScreen: React.FC = () => {
  const { t } = useTranslation();
  const { profile } = useAuthStore();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.iconCircle}>
        <Ban size={rs(40)} color={colors.danger} strokeWidth={2} />
      </View>
      <Text style={styles.title}>{t('moderation.bannedTitle')}</Text>
      {profile?.ban_reason && <Text style={styles.reason}>{profile.ban_reason}</Text>}
      <Button label={t('auth.logout')} onPress={signOut} variant="outline" style={styles.btn} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: 32 },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: { fontSize: rs(20), fontWeight: '800', color: colors.textPrimary, textAlign: 'center', marginBottom: 8 },
  reason: { fontSize: rs(15), color: colors.textSecondary, textAlign: 'center', marginBottom: 24 },
  btn: { minWidth: 160 },
});
