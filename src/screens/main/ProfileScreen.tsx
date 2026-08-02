import React, { useCallback, useRef, useState } from 'react';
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
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Settings, Star, Heart, Plus, ChevronRight, FlaskConical, Flame, Eye, Home, AlertTriangle, Crown, Trophy, Award } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { Pet } from '../../types/database';
import { Image } from 'expo-image';
import { signOut } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';
import { usePetStore } from '../../store/petStore';
import { usePets } from '../../hooks/usePets';
import { usePremium } from '../../hooks/usePremium';
import { PetAvatar } from '../../components/common/PetAvatar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { UrgentBadge } from '../../components/common/UrgentBadge';
import { PersonalityBadge } from '../../components/personality/PersonalityBadge';
import { ShareableProfileCard } from '../../components/cards/ShareableProfileCard';
import { UrgentModeModal } from '../shared/UrgentModeModal';
import { PERSONALITY_TYPE_INFO } from '../../utils/personality';
import { captureAndShareCard } from '../../utils/shareProfile';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';

const FREE_PET_LIMIT = 5;
const PREMIUM_PET_LIMIT = 15;

export const ProfileScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { profile } = useAuthStore();
  const { activePet, myPets, setActivePet, loadMyPets } = usePets();
  const { isPremium, showPaywall } = usePremium();
  const PET_LIMIT = isPremium ? PREMIUM_PET_LIMIT : FREE_PET_LIMIT;
  const shareCardRef = useRef<View>(null);
  const [urgentPet, setUrgentPet] = useState<Pet | null>(null);

  // Reload on every focus so moderation status changes (admin approvals) show up
  useFocusEffect(useCallback(() => { loadMyPets(); }, []));

  const handleUrgentToggle = (pet: Pet) => {
    if (!isPremium) {
      showPaywall('urgent_mode');
      return;
    }
    // Only one pet can be in urgent mode at a time
    if (!pet.is_urgent && myPets.some((p) => p.is_urgent && p.id !== pet.id)) {
      Alert.alert(t('urgent.title'), t('urgent.limitReached'));
      return;
    }
    setUrgentPet(pet);
  };

  const handleLogout = async () => {
    Alert.alert(t('auth.logout'), t('auth.logoutConfirm'), [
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
          <Button label={t('profile.upgradeToPremium')} onPress={() => navigation.navigate('Paywall', {})} variant="primary" style={styles.premiumBtn} />
        )}

        <Text style={styles.sectionTitle}>{t('profile.myPets')}</Text>
        {myPets.length === 0 && (
          <Text style={styles.noPetsText}>{t('profile.noPets')}</Text>
        )}
        {myPets.map((pet) => (
          <View
            key={pet.id}
            style={[styles.petCard, pet.id === activePet?.id && styles.petRowActive, pet.is_urgent && styles.petRowUrgent]}
          >
            <TouchableOpacity
              style={styles.petRow}
              onPress={() => setActivePet(pet)}
              accessibilityLabel={pet.name}
            >
              <PetAvatar uri={pet.photos[0] ?? null} name={pet.name} size={48} />
              <View style={styles.petInfo}>
                <Text style={styles.petName}>{pet.name}</Text>
                {pet.personality_type && (
                  <Text style={styles.petPersonality}>
                    {PERSONALITY_TYPE_INFO[pet.personality_type].emoji}{' '}
                    {t(PERSONALITY_TYPE_INFO[pet.personality_type].nameKey)}
                  </Text>
                )}
                {pet.is_urgent && <UrgentBadge size="small" />}
              </View>
              {pet.moderation_status === 'pending' ? (
                <Badge label={t('moderation.pendingBadge')} variant="warning" />
              ) : pet.moderation_status !== 'rejected' && pet.id === activePet?.id ? (
                <Badge label={t('profile.activeBadge')} variant="primary" />
              ) : null}
              {pet.personality_type && (
                <PersonalityBadge personalityType={pet.personality_type} size="medium" />
              )}
              <TouchableOpacity style={styles.editBtn} onPress={() => navigation.navigate('PetWizard', { editPetId: pet.id })} accessibilityLabel={t('profile.editProfile')}>
                <ChevronRight size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </TouchableOpacity>

            {pet.moderation_status === 'rejected' && (
              <TouchableOpacity
                style={styles.moderationRow}
                onPress={() => navigation.navigate('ModerationStatus', { petId: pet.id })}
                accessibilityLabel={t('moderation.rejectedBadge')}
                accessibilityRole="button"
              >
                <Badge label={t('moderation.rejectedBadge')} variant="danger" />
                <Text style={styles.moderationLink}>{t('moderation.viewReason')}</Text>
              </TouchableOpacity>
            )}

            {/* Urgent mode toggle — only for approved pets (others aren't visible in Discover) */}
            {pet.moderation_status === 'approved' && (
              <TouchableOpacity
                style={[styles.urgentToggle, pet.is_urgent && styles.urgentToggleActive]}
                onPress={() => handleUrgentToggle(pet)}
                accessibilityLabel={t(pet.is_urgent ? 'urgent.deactivate' : 'urgent.activate')}
                accessibilityRole="button"
              >
                <Flame size={14} color={pet.is_urgent ? colors.white : '#FF4500'} />
                <Text style={[styles.urgentToggleText, pet.is_urgent && styles.urgentToggleTextActive]}>
                  {t(pet.is_urgent ? 'urgent.deactivate' : 'urgent.activate')}
                </Text>
                {!isPremium && <Crown size={rs(14)} color={colors.superlike} strokeWidth={2.25} />}
              </TouchableOpacity>
            )}
          </View>
        ))}

        {/* Who Liked You */}
        <TouchableOpacity
          style={styles.whoLikedBtn}
          onPress={() => isPremium ? navigation.navigate('WhoLikedYou') : showPaywall('who_liked_you')}
          accessibilityLabel={t('whoLikedYou.title')}
          accessibilityRole="button"
        >
          <Eye size={18} color={colors.secondary} />
          <Text style={styles.whoLikedText}>{t('whoLikedYou.title')}</Text>
          {!isPremium && <Crown size={rs(14)} color={colors.superlike} strokeWidth={2.25} />}
        </TouchableOpacity>

        {/* Personality test button for active pet */}
        {activePet && (
          <TouchableOpacity
            style={styles.personalityTestBtn}
            onPress={() =>
              navigation.navigate('PersonalityTest', { petId: activePet.id })
            }
            accessibilityLabel={t(
              activePet.personality_type
                ? 'personality.retakeTest'
                : 'personality.takeTest'
            )}
            accessibilityRole="button"
          >
            <FlaskConical size={18} color={colors.primary} />
            <Text style={styles.personalityTestText}>
              {t(
                activePet.personality_type
                  ? 'personality.retakeTest'
                  : 'personality.takeTest'
              )}
            </Text>
          </TouchableOpacity>
        )}

        {myPets.length < PET_LIMIT ? (
          <TouchableOpacity style={styles.addPetBtn} onPress={() => navigation.navigate('PetWizard', {})} accessibilityLabel={t('profile.addPet')}>
            <Plus size={20} color={colors.primary} />
            <Text style={styles.addPetText}>{t('profile.addPet')}</Text>
          </TouchableOpacity>
        ) : !isPremium && myPets.length < PREMIUM_PET_LIMIT ? (
          <TouchableOpacity style={styles.addPetBtn} onPress={() => showPaywall('pet_limit')} accessibilityLabel={t('profile.addPet')}>
            <Plus size={20} color={colors.primary} />
            <Text style={styles.addPetText}>{t('profile.addPet')}</Text>
          </TouchableOpacity>
        ) : null}

        {/* Adoption & Lost Pet */}
        <View style={styles.communityRow}>
          <TouchableOpacity
            style={styles.communityBtn}
            onPress={() => navigation.navigate('AdoptionListings')}
            accessibilityLabel={t('adoption.title')}
            accessibilityRole="button"
          >
            <Home size={20} color="#6C63FF" />
            <Text style={[styles.communityBtnText, { color: '#6C63FF' }]}>{t('adoption.create')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.communityBtn, styles.lostBtn]}
            onPress={() => navigation.navigate('LostPets')}
            accessibilityLabel={t('lostPet.title')}
            accessibilityRole="button"
          >
            <AlertTriangle size={20} color="#E53935" />
            <Text style={[styles.communityBtnText, { color: '#E53935' }]}>{t('lostPet.create')}</Text>
          </TouchableOpacity>
        </View>

        {/* Contests entry */}
        <TouchableOpacity
          style={[styles.successStoriesBtn, { borderWidth: 1.5, borderColor: 'rgba(255,140,0,0.3)' }]}
          onPress={() => navigation.navigate('Contests')}
          accessibilityLabel={t('contests.title')}
          accessibilityRole="button"
        >
          <View style={[styles.entryIconCircle, { backgroundColor: colors.warningSoft }]}>
            <Trophy size={rs(20)} color={colors.warning} strokeWidth={2} />
          </View>
          <View style={styles.successStoriesInfo}>
            <Text style={styles.successStoriesTitle}>{t('contests.title')}</Text>
            <Text style={styles.successStoriesSubtitle}>{t('contests.subtitle')}</Text>
          </View>
          <ChevronRight size={18} color={colors.textMuted} />
        </TouchableOpacity>

        {/* Success Stories entry */}
        <TouchableOpacity
          style={styles.successStoriesBtn}
          onPress={() => navigation.navigate('SuccessStories')}
          accessibilityLabel={t('successStories.title')}
          accessibilityRole="button"
        >
          <View style={[styles.entryIconCircle, { backgroundColor: colors.secondarySoft }]}>
            <Award size={rs(20)} color={colors.secondaryDark} strokeWidth={2} />
          </View>
          <View style={styles.successStoriesInfo}>
            <Text style={styles.successStoriesTitle}>{t('successStories.title')}</Text>
            <Text style={styles.successStoriesSubtitle}>{t('successStories.subtitle')}</Text>
          </View>
          <ChevronRight size={18} color={colors.textMuted} />
        </TouchableOpacity>

        {/* Share active pet profile */}
        {activePet && (
          <TouchableOpacity
            style={styles.shareProfileBtn}
            onPress={() => captureAndShareCard(shareCardRef, activePet, t)}
            accessibilityLabel={t('share.profile')}
            accessibilityRole="button"
          >
            <Text style={styles.shareProfileText}>{t('share.button')} {activePet.name}</Text>
          </TouchableOpacity>
        )}

        <Button label={t('auth.logout')} onPress={handleLogout} variant="ghost" style={styles.logoutBtn} textStyle={{ color: colors.danger }} />
      </ScrollView>

      {/* Offscreen share card */}
      {activePet && (
        <View style={styles.offscreen} pointerEvents="none">
          <ShareableProfileCard ref={shareCardRef} pet={activePet} />
        </View>
      )}

      {/* Urgent mode modal */}
      {urgentPet && (
        <UrgentModeModal
          petId={urgentPet.id}
          isActive={!!urgentPet.is_urgent}
          visible={!!urgentPet}
          onClose={() => setUrgentPet(null)}
        />
      )}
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
  petCard: { backgroundColor: colors.white, borderRadius: radius.md, padding: 12, gap: 10, ...shadow.soft },
  petRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  petRowActive: { borderWidth: 2, borderColor: colors.primary },
  petInfo: { flex: 1, gap: 2 },
  petName: { fontSize: rs(16), fontWeight: '600', color: colors.textPrimary },
  petPersonality: { fontSize: rs(12), color: colors.textSecondary, fontWeight: '500' },
  editBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  petRowUrgent: { borderWidth: 2, borderColor: '#FF4500' },
  noPetsText: { fontSize: rs(14), color: colors.textSecondary, paddingVertical: 8 },
  moderationRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 60 },
  moderationLink: { fontSize: rs(12), fontWeight: '600', color: colors.danger, textDecorationLine: 'underline' },
  urgentToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: `rgba(255,69,0,0.08)`,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: 'flex-start',
    marginLeft: 60,
  },
  urgentToggleActive: { backgroundColor: '#FF4500' },
  urgentToggleText: { fontSize: rs(12), fontWeight: '600', color: '#FF4500' },
  urgentToggleTextActive: { color: colors.white },
  premiumTag: { fontSize: rs(12) },
  whoLikedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: `${colors.secondary}12`,
    borderRadius: radius.md,
    padding: 14,
    borderWidth: 1.5,
    borderColor: `${colors.secondary}30`,
  },
  whoLikedText: { flex: 1, fontSize: rs(14), fontWeight: '600', color: colors.secondary },
  personalityTestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: `${colors.primary}10`,
    borderRadius: radius.md,
    padding: 14,
    borderWidth: 1.5,
    borderColor: `${colors.primary}25`,
  },
  personalityTestText: { fontSize: rs(15), fontWeight: '600', color: colors.primary },
  successStoriesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: 14,
    ...shadow.soft,
  },
  entryIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successStoriesInfo: { flex: 1 },
  successStoriesTitle: { fontSize: rs(15), fontWeight: '700', color: colors.textPrimary },
  successStoriesSubtitle: { fontSize: rs(12), color: colors.textSecondary, marginTop: 1 },
  shareProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  shareProfileText: { fontSize: rs(14), fontWeight: '600', color: colors.textSecondary },
  offscreen: { position: 'absolute', top: -9999, left: -9999, opacity: 0 },
  addPetBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: `${colors.primary}10`, borderRadius: radius.md, padding: 14, borderWidth: 1.5, borderColor: `${colors.primary}30`, borderStyle: 'dashed' },
  addPetText: { fontSize: rs(15), fontWeight: '600', color: colors.primary },
  logoutBtn: { marginTop: 8 },
  communityRow: { flexDirection: 'row', gap: 12 },
  communityBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(108,99,255,0.08)',
    borderRadius: radius.md,
    padding: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(108,99,255,0.2)',
  },
  lostBtn: {
    backgroundColor: 'rgba(229,57,53,0.08)',
    borderColor: 'rgba(229,57,53,0.2)',
  },
  communityBtnText: { fontSize: rs(13), fontWeight: '700' },
});
