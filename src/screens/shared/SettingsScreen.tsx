import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, TextInput, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronRight, Camera, MapPin, ShieldCheck, Users as UsersIcon, Crown } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import appJson from '../../../app.json';
import i18n from '../../i18n';
import { signOut, deleteAccount, updateProfile } from '../../api/auth';
import { setPetActive } from '../../api/pets';
import { uploadOwnerAvatar } from '../../api/storage';
import { pickImage } from '../../utils/image';
import { useAuthStore } from '../../store/authStore';
import { usePets } from '../../hooks/usePets';
import { usePremium } from '../../hooks/usePremium';
import { useLocation } from '../../hooks/useLocation';
import { PetAvatar } from '../../components/common/PetAvatar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

export const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { profile, setProfile } = useAuthStore();
  const { myPets, loadMyPets } = usePets();
  const { isPremium, requirePremium } = usePremium();
  const { requestLocationWithCity } = useLocation();

  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [city, setCity] = useState(profile?.city ?? '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [locating, setLocating] = useState(false);

  const isDirty = displayName !== (profile?.display_name ?? '') || city !== (profile?.city ?? '');

  const toggleLanguage = () => {
    const next = i18n.language === 'tr' ? 'en' : 'tr';
    i18n.changeLanguage(next);
  };

  const handleAvatarChange = async () => {
    if (!profile) return;
    const uri = await pickImage();
    if (!uri) return;
    try {
      const avatarUrl = await uploadOwnerAvatar(profile.id, uri);
      const updated = await updateProfile(profile.id, { avatar_url: avatarUrl });
      setProfile(updated);
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    }
  };

  const handleSaveProfile = async () => {
    if (!profile) return;
    setSavingProfile(true);
    try {
      const updated = await updateProfile(profile.id, { display_name: displayName.trim(), city: city.trim() });
      setProfile(updated);
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdateLocation = async () => {
    if (!profile) return;
    setLocating(true);
    try {
      const result = await requestLocationWithCity();
      if (!result) {
        Alert.alert(t('common.error'), t('location.permissionDenied'));
        return;
      }
      const updated = await updateProfile(profile.id, {
        lat: result.lat,
        lng: result.lng,
        city: result.city ?? profile.city,
        is_location_override: false,
      });
      setProfile(updated);
      setCity(updated.city ?? '');
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    } finally {
      setLocating(false);
    }
  };

  const handleTogglePetActive = async (petId: string, nextActive: boolean) => {
    try {
      await setPetActive(petId, nextActive);
      await loadMyPets();
    } catch {
      Alert.alert(t('common.error'), t('common.retry'));
    }
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:support@matemypet.app');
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
      {
        text: t('auth.deleteAccount'),
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAccount();
          } catch {
            Alert.alert(t('common.error'), t('settings.deleteAccountError'));
          }
        },
      },
    ]);
  };

  const Row: React.FC<{ label: string; children?: React.ReactNode; onPress?: () => void; danger?: boolean }> = ({ label, children, onPress, danger }) => (
    <TouchableOpacity style={styles.row} onPress={onPress} disabled={!onPress} accessibilityLabel={label}>
      <Text style={[styles.rowLabel, danger && styles.dangerText]}>{label}</Text>
      {children ?? (onPress ? <ChevronRight size={18} color={colors.textMuted} /> : null)}
    </TouchableOpacity>
  );

  const SectionTitle: React.FC<{ label: string }> = ({ label }) => (
    <Text style={styles.sectionTitle}>{label}</Text>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Account */}
        <SectionTitle label={t('settings.account')} />
        <View style={styles.group}>
          <View style={styles.accountHeader}>
            <TouchableOpacity onPress={handleAvatarChange} accessibilityLabel={t('settings.changeAvatar')}>
              <PetAvatar uri={profile?.avatar_url ?? null} name={profile?.display_name ?? 'U'} size={72} />
              <View style={styles.avatarBadge}>
                <Camera size={14} color={colors.white} />
              </View>
            </TouchableOpacity>
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>{t('wizard.displayName')}</Text>
            <TextInput
              style={styles.input}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder={t('wizard.displayNamePlaceholder')}
              placeholderTextColor={colors.textMuted}
              accessibilityLabel={t('wizard.displayName')}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>{t('wizard.city')}</Text>
            <TextInput
              style={styles.input}
              value={city}
              onChangeText={setCity}
              placeholder={t('wizard.cityPlaceholder')}
              placeholderTextColor={colors.textMuted}
              accessibilityLabel={t('wizard.city')}
            />
          </View>
          {isDirty && (
            <Button
              label={t('common.save')}
              onPress={handleSaveProfile}
              loading={savingProfile}
              style={styles.saveBtn}
            />
          )}
        </View>

        {/* Location */}
        <SectionTitle label={t('settings.location')} />
        <View style={styles.group}>
          <Row label={t('location.currentLocation')}>
            <Text style={styles.valueText}>{profile?.city || t('location.notSet')}</Text>
          </Row>
          {profile?.is_location_override && (
            <View style={styles.overrideBanner}>
              <MapPin size={14} color={colors.secondary} />
              <Text style={styles.overrideBannerText}>{t('location.overrideActive')}</Text>
            </View>
          )}
          <Row
            label={t('location.updateGps')}
            onPress={handleUpdateLocation}
          >
            {locating ? <Text style={styles.valueText}>...</Text> : <ChevronRight size={18} color={colors.textMuted} />}
          </Row>
          <Row
            label={t('location.changePassport')}
            onPress={() => requirePremium('change_location', () => navigation.navigate('ChangeLocation'))}
          >
            {!isPremium && <Crown size={rs(14)} color={colors.superlike} strokeWidth={2.25} />}
          </Row>
        </View>

        {/* Privacy */}
        {myPets.length > 0 && (
          <>
            <SectionTitle label={t('settings.privacy')} />
            <View style={styles.group}>
              {myPets.map((pet) => (
                <View key={pet.id} style={styles.row}>
                  <View style={styles.petVisibilityInfo}>
                    <Text style={styles.rowLabel}>{pet.name}</Text>
                    <Text style={styles.petVisibilityHint}>
                      {pet.is_active ? t('settings.visibleHint') : t('settings.pausedHint')}
                    </Text>
                  </View>
                  <Switch
                    value={pet.is_active}
                    onValueChange={(v) => handleTogglePetActive(pet.id, v)}
                    trackColor={{ false: colors.textMuted, true: colors.primary }}
                    ios_backgroundColor={colors.textMuted}
                    thumbColor={colors.white}
                    accessibilityLabel={`${pet.name} ${t('settings.visibleHint')}`}
                  />
                </View>
              ))}
            </View>
          </>
        )}

        {/* Discovery */}
        <SectionTitle label={t('settings.discovery')} />
        <View style={styles.group}>
          <Row label={t('filters.title')} onPress={() => navigation.navigate('Filters')} />
        </View>

        {/* Subscription */}
        <SectionTitle label={t('settings.subscription')} />
        <View style={styles.group}>
          <Row label={t('settings.currentPlan')}>
            <Badge
              label={profile?.is_premium ? (profile.premium_tier === 'breeder_pro' ? t('profile.breederPro') : t('profile.premium')) : t('settings.freePlan')}
              variant={profile?.is_premium ? 'premium' : 'secondary'}
            />
          </Row>
          {!profile?.is_premium && (
            <Row label={t('profile.upgradeToPremium')} onPress={() => navigation.navigate('Paywall', {})} />
          )}
        </View>

        {/* Language */}
        <SectionTitle label={t('settings.general')} />
        <View style={styles.group}>
          <Row label={t('settings.language')}>
            <TouchableOpacity onPress={toggleLanguage} style={styles.langToggle} accessibilityLabel={t('settings.language')}>
              <Text style={styles.langText}>{i18n.language === 'tr' ? '🇹🇷 Türkçe' : '🇬🇧 English'}</Text>
            </TouchableOpacity>
          </Row>
        </View>

        {/* Admin */}
        {profile?.is_admin && (
          <>
            <SectionTitle label={t('settings.admin')} />
            <View style={styles.group}>
              <Row label={t('moderation.adminReviewTitle')} onPress={() => navigation.navigate('AdminReview')}>
                <ShieldCheck size={18} color={colors.textMuted} />
              </Row>
              <Row label={t('moderation.adminUsersTitle')} onPress={() => navigation.navigate('AdminUsers')}>
                <UsersIcon size={18} color={colors.textMuted} />
              </Row>
            </View>
          </>
        )}

        {/* Help & Legal */}
        <SectionTitle label={t('settings.helpAndLegal')} />
        <View style={styles.group}>
          <Row label={t('settings.contactSupport')} onPress={handleContactSupport} />
          <View style={styles.legalSection}>
            <Text style={styles.legalTitle}>{t('legal.title')}</Text>
            <Text style={styles.legalText}>{t('legal.disclaimer')}</Text>
          </View>
        </View>

        {/* About */}
        <SectionTitle label={t('settings.about')} />
        <View style={styles.group}>
          <Row label={t('settings.version')}>
            <Text style={styles.valueText}>{appJson.expo.version}</Text>
          </Row>
        </View>

        {/* Account actions */}
        <View style={styles.group}>
          <Row label={t('auth.logout')} onPress={handleLogout} danger />
          <Row label={t('auth.deleteAccount')} onPress={handleDeleteAccount} danger />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, gap: 8, paddingBottom: 40 },
  sectionTitle: { fontSize: rs(13), fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 16, marginBottom: 4 },
  group: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: 'hidden', ...shadow.soft },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontSize: rs(15), color: colors.textPrimary, fontWeight: '500' },
  dangerText: { color: colors.danger },
  valueText: { fontSize: rs(14), color: colors.textSecondary },
  premiumTag: { fontSize: rs(14) },
  langToggle: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: colors.inputBg, borderRadius: radius.md },
  langText: { fontSize: rs(14), fontWeight: '600', color: colors.textPrimary },
  legalSection: { padding: 16, gap: 8 },
  legalTitle: { fontSize: rs(13), fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  legalText: { fontSize: rs(12), color: colors.textMuted, lineHeight: rs(18) },
  accountHeader: { alignItems: 'center', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: colors.border },
  avatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  field: { paddingHorizontal: 16, paddingVertical: 12, gap: 6, borderBottomWidth: 1, borderBottomColor: colors.border },
  fieldLabel: { fontSize: rs(12), fontWeight: '600', color: colors.textSecondary },
  input: { fontSize: rs(15), color: colors.textPrimary, paddingVertical: 4 },
  saveBtn: { margin: 16 },
  overrideBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: `${colors.secondary}12`,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  overrideBannerText: { fontSize: rs(12), fontWeight: '600', color: colors.secondary },
  petVisibilityInfo: { flex: 1, gap: 2 },
  petVisibilityHint: { fontSize: rs(12), color: colors.textMuted },
});
