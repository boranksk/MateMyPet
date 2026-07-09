import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MailCheck } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/app';
import { verifySignupCode, resendSignupCode } from '../../api/auth';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';
import { Button } from '../../components/common/Button';

type VerifyEmailRouteProp = RouteProp<AuthStackParamList, 'VerifyEmail'>;

const RESEND_COOLDOWN_SECONDS = 60;
const CODE_LENGTH = 6;

export const VerifyEmailScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const route = useRoute<VerifyEmailRouteProp>();
  const { email } = route.params;

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleVerify = async () => {
    if (code.trim().length !== CODE_LENGTH) {
      setError(t('auth.invalidCode'));
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      await verifySignupCode(email, code.trim());
      // Successful verification creates a session; RootNavigator picks it up automatically.
    } catch {
      setError(t('auth.invalidCode'));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    try {
      await resendSignupCode(email);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      Alert.alert(t('common.success'), t('auth.codeResent'));
    } catch {
      Alert.alert(t('common.error'), t('auth.signupError'));
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.kav}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View style={styles.logoCircle}>
              <MailCheck size={rs(40)} color={colors.primary} strokeWidth={2} />
            </View>
            <Text style={styles.title}>{t('auth.verifyEmailTitle')}</Text>
            <Text style={styles.subtitle}>{t('auth.verifyEmailSubtitle', { email })}</Text>
          </View>

          <View style={[styles.form, isTablet && styles.formTablet]}>
            <View style={styles.field}>
              <TextInput
                style={[styles.codeInput, error ? styles.inputError : null]}
                value={code}
                onChangeText={(v) => {
                  setCode(v.replace(/[^0-9]/g, '').slice(0, CODE_LENGTH));
                  if (error) setError(undefined);
                }}
                placeholder={t('auth.codePlaceholder')}
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                maxLength={CODE_LENGTH}
                accessibilityLabel={t('auth.codePlaceholder')}
              />
              {error && <Text style={styles.errorText}>{error}</Text>}
            </View>

            <Button label={t('auth.verifyCode')} onPress={handleVerify} loading={loading} style={styles.verifyBtn} />

            <TouchableOpacity
              onPress={handleResend}
              disabled={cooldown > 0 || resending}
              style={styles.resendRow}
              accessibilityLabel={t('auth.resendCode')}
            >
              <Text style={[styles.resendText, cooldown > 0 && styles.resendTextDisabled]}>
                {cooldown > 0 ? t('auth.resendCodeIn', { seconds: cooldown }) : t('auth.resendCode')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.changeEmailRow} accessibilityLabel={t('auth.changeEmail')}>
              <Text style={styles.changeEmailText}>{t('auth.changeEmail')}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  kav: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },
  header: { alignItems: 'center', paddingTop: 40, paddingBottom: 32 },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: { fontSize: rs(26), fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: rs(15), color: colors.textSecondary, marginTop: 6, textAlign: 'center' },
  form: { gap: 16 },
  formTablet: { maxWidth: 480, alignSelf: 'center', width: '100%' },
  field: { gap: 6 },
  codeInput: {
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 16,
    fontSize: rs(22),
    letterSpacing: 8,
    textAlign: 'center',
    color: colors.textPrimary,
    backgroundColor: colors.white,
  },
  inputError: { borderColor: colors.danger },
  errorText: { fontSize: rs(12), color: colors.danger, textAlign: 'center' },
  verifyBtn: { marginTop: 8 },
  resendRow: { alignItems: 'center', marginTop: 8 },
  resendText: { color: colors.primary, fontWeight: '700', fontSize: rs(14) },
  resendTextDisabled: { color: colors.textMuted },
  changeEmailRow: { alignItems: 'center', marginTop: 4 },
  changeEmailText: { color: colors.textSecondary, fontSize: rs(13) },
});
