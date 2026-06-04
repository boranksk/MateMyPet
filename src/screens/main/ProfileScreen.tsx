import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Settings, Star, Heart, Plus, ChevronRight } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { Image } from 'expo-image';
import { signOut } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';
import { usePetStore } from '../../store/petStore';
import { usePets } from '../../hooks/usePets';
import { PetAvatar } from '../../components/common/PetAvatar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

export const ProfileScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { profile } = useAuthStore();
  const { activePet, myPets, setActivePet, loadMyPets } = usePets();

  useEffect(() => { loadMyPets(); }, []);

  const handleLogout = async () => {
    Alert.alert(t('auth.logout'), t('auth.deleteAccountConfirm').replace('hesabınızı silmek', 'çıkış yapmak').replace('Bu işlem geri alınamaz.', ''), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('auth.logout'),
        onPress: async () => {
          try { await signOut(); } catch { Alert.alert(t('common.error')); }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('profile.title')}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} accessibilityLabel={t('profile.settings')}>
          <Settings size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scroll, isTablet && styles.scrollTablet]}>
        <View style={styles.profileCard}>
          <PetAvatar uri={profile?.avatar_url ?? null} name={profile?.display_name ?? 'U'} size={80} />
          <View style={styles.profileInfo}>
            <Text style={styles.displayName}>{profile?.display_name ?? ''}</Text>
            {profile?.city && <Text style={styles.city}>{profile.city}</Text>}
            {profile?.is_premium && (
              <Badge label={profile.premium_tier === 'breeder_pro' ? t('profile.breederPro') : t('profile.premium')} variant="premium" />
            )}
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Heart size={20} color={colors.primary} />
            <Text style={styles.statNum}>0</Text>
            <Text style={styles.statLabel}>{t('profile.matches')}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Star size={20} color={colors.superlike} />
            <Text style={styles.statNum}>0</Text>
            <Text style={styles.statLabel}>{t('profile.superlikesReceived')}</Text>
          </View>
        </View>

        {!profile?.is_premium && (
          <Button label={t('profile.upgradeToPremium')} onPress={() => navigation.navigate('Paywall')} variant="primary" style={styles.premiumBtn} />
        )}

        <Text style={styles.sectionTitle}>{t('profile.myPets')}</Text>
        {myPets.map((pet) => (
          <TouchableOpacity
            key={pet.id}
            style={[styles.petRow, pet.id === activePet?.id && styles.petRowActive]}
            onPress={() => setActivePet(pet)}
            accessibilityLabel={pet.name}
          >
            <PetAvatar uri={pet.photos[0] ?? null} name={pet.name} size={48} />
            <Text style={styles.petName}>{pet.name}</Text>
            {pet.id === activePet?.id && <Badge label="Aktif" variant="primary" />}
            <TouchableOpacity style={styles.editBtn} onPress={() => navigation.navigate('PetWizard', { editPetId: pet.id })} accessibilityLabel={t('profile.editProfile')}>
              <ChevronRight size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}

        {myPets.length < 3 && (
          <TouchableOpacity style={styles.addPetBtn} onPress={() => navigation.navigate('PetWizard', {})} accessibilityLabel={t('profile.addPet')}>
            <Plus size={20} color={colors.primary} />
            <Text style={styles.addPetText}>{t('profile.addPet')}</Text>
          </TouchableOpacity>
        )}

        <Button label={t('auth.logout')} onPress={handleLogout} variant="ghost" style={styles.logoutBtn} textStyle={{ color: colors.danger }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const SUPERLIKE_COLOR = '#FFD700';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontSize: rs(22), fontWeight: '800', color: colors.textPrimary },
  scroll: { paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  scrollTablet: { maxWidth: 600, alignSelf: 'center', width: '100%' },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, ...shadow.soft },
  profileInfo: { flex: 1, gap: 4 },
  displayName: { fontSize: rs(20), fontWeight: '700', color: colors.textPrimary },
  city: { fontSize: rs(14), color: colors.textSecondary },
  statsRow: { flexDirection: 'row', backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, ...shadow.soft },
  stat: { flex: 1, alignItems: 'center', gap: 4 },
  statNum: { fontSize: rs(22), fontWeight: '800', color: colors.textPrimary },
  statLabel: { fontSize: rs(12), color: colors.textSecondary },
  statDivider: { width: 1, backgroundColor: colors.border, marginVertical: 4 },
  premiumBtn: {},
  sectionTitle: { fontSize: rs(16), fontWeight: '700', color: colors.textPrimary, marginTop: 8 },
  petRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white, borderRadius: radius.md, padding: 12, ...shadow.soft },
  petRowActive: { borderWidth: 2, borderColor: colors.primary },
  petName: { flex: 1, fontSize: rs(16), fontWeight: '600', color: colors.textPrimary },
  editBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  addPetBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: `${colors.primary}10`, borderRadius: radius.md, padding: 14, borderWidth: 1.5, borderColor: `${colors.primary}30`, borderStyle: 'dashed' },
  addPetText: { fontSize: rs(15), fontWeight: '600', color: colors.primary },
  logoutBtn: { marginTop: 8 },
});
