import React, { useState } from 'react';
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
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Eye, EyeOff, PawPrint } from 'lucide-react-native';
import { AuthStackParamList } from '../../types/app';
import { signUp } from '../../api/auth';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';
import { Button } from '../../components/common/Button';
import { isValidEmail, isValidPassword, passwordRules } from '../../utils/validation';

export const SignupScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; confirmPassword?: string }>({});

  const rules = passwordRules(password);

  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!isValidEmail(email)) e.email = t('auth.invalidEmail');
    if (!isValidPassword(password)) e.password = t('auth.passwordTooShort');
    if (confirmPassword !== password) e.confirmPassword = t('auth.passwordMismatch');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const trimmedEmail = email.trim();
      await signUp(trimmedEmail, password);
      navigation.navigate('VerifyEmail', { email: trimmedEmail });
    } catch (err) {
      if (err instanceof Error && err.message === 'EMAIL_ALREADY_REGISTERED') {
        setErrors((prev) => ({ ...prev, email: t('auth.emailAlreadyRegistered') }));
      } else {
        Alert.alert(t('common.error'), t('auth.signupError'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.kav}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View style={styles.logoCircle}>
              <PawPrint size={rs(40)} color={colors.primary} strokeWidth={2} />
            </View>
            <Text style={styles.title}>{t('auth.signup')}</Text>
            <Text style={styles.subtitle}>{t('auth.welcomeSubtitle')}</Text>
          </View>

          <View style={[styles.form, isTablet && styles.formTablet]}>
            <View style={styles.field}>
              <Text style={styles.label}>{t('auth.email')}</Text>
              <TextInput
                style={[styles.input, errors.email ? styles.inputError : null]}
                value={email}
                onChangeText={(v) => {
                  setEmail(v);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder={t('auth.emailPlaceholder')}
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                accessibilityLabel={t('auth.email')}
              />
              {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>{t('auth.password')}</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  style={[styles.input, styles.passwordInput, errors.password ? styles.inputError : null]}
                  value={password}
                  onChangeText={setPassword}
                  placeholder={t('auth.passwordPlaceholder')}
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  autoComplete="new-password"
                  accessibilityLabel={t('auth.password')}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPassword((v) => !v)}
                  accessibilityLabel={t('auth.password')}
                >
                  {showPassword ? (
                    <EyeOff size={20} color={colors.textSecondary} />
                  ) : (
                    <Eye size={20} color={colors.textSecondary} />
                  )}
                </TouchableOpacity>
              </View>
              {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

              {password.length > 0 && (
                <View style={styles.rulesBox}>
                  <Text style={[styles.ruleText, rules.length && styles.ruleTextOk]}>
                    {rules.length ? '✓' : '•'} {t('auth.ruleLength')}
                  </Text>
                  <Text style={[styles.ruleText, rules.lowercase && styles.ruleTextOk]}>
                    {rules.lowercase ? '✓' : '•'} {t('auth.ruleLowercase')}
                  </Text>
                  <Text style={[styles.ruleText, rules.uppercase && styles.ruleTextOk]}>
                    {rules.uppercase ? '✓' : '•'} {t('auth.ruleUppercase')}
                  </Text>
                  <Text style={[styles.ruleText, rules.digit && styles.ruleTextOk]}>
                    {rules.digit ? '✓' : '•'} {t('auth.ruleDigit')}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>{t('auth.confirmPassword')}</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  style={[styles.input, styles.passwordInput, errors.confirmPassword ? styles.inputError : null]}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder={t('auth.confirmPasswordPlaceholder')}
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showConfirmPassword}
                  autoComplete="new-password"
                  accessibilityLabel={t('auth.confirmPassword')}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowConfirmPassword((v) => !v)}
                  accessibilityLabel={t('auth.confirmPassword')}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} color={colors.textSecondary} />
                  ) : (
                    <Eye size={20} color={colors.textSecondary} />
                  )}
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
            </View>

            <Button label={t('auth.signup')} onPress={handleSignup} loading={loading} style={styles.signupBtn} />

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>{t('auth.hasAccount')} </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')} accessibilityLabel={t('auth.loginHere')}>
                <Text style={styles.loginLink}>{t('auth.loginHere')}</Text>
              </TouchableOpacity>
            </View>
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
  title: { fontSize: rs(28), fontWeight: '800', color: colors.textPrimary },
  subtitle: { fontSize: rs(15), color: colors.textSecondary, marginTop: 6, textAlign: 'center' },
  form: { gap: 16 },
  formTablet: { maxWidth: 480, alignSelf: 'center', width: '100%' },
  field: { gap: 6 },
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
  passwordRow: { flexDirection: 'row', alignItems: 'center' },
  passwordInput: { flex: 1, paddingRight: 48 },
  eyeButton: {
    position: 'absolute',
    right: 14,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputError: { borderColor: colors.danger },
  errorText: { fontSize: rs(12), color: colors.danger },
  rulesBox: { gap: 2, marginTop: 2 },
  ruleText: { fontSize: rs(12), color: colors.textMuted },
  ruleTextOk: { color: colors.success },
  signupBtn: { marginTop: 8 },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 8 },
  loginText: { color: colors.textSecondary, fontSize: rs(14) },
  loginLink: { color: colors.primary, fontWeight: '700', fontSize: rs(14) },
});
