import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  FlatList,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  SlidersHorizontal,
  PawPrint,
  Home,
  Siren,
  Heart,
  Star,
  X,
  Trophy,
  ChevronRight,
  Plus,
  Hourglass,
  Ban,
  LucideIcon,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/app';
import { Pet } from '../../types/database';
import { SwipeCardStack } from '../../components/cards/SwipeCardStack';
import { AdoptionCard } from '../../components/cards/AdoptionCard';
import { LostPetCard } from '../../components/cards/LostPetCard';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { BottomSheet } from '../../components/common/BottomSheet';
import { FiltersScreen } from '../shared/FiltersScreen';
import { colors } from '../../theme/colors';
import { shadow } from '../../theme/spacing';
import { PressableScale } from '../../components/common/PressableScale';
import { rs, wp, isTablet } from '../../hooks/useResponsive';
import { usePets } from '../../hooks/usePets';
import { useSwipe } from '../../hooks/useSwipe';
import { useDailyLimits } from '../../hooks/useDailyLimits';
import { useAdoption } from '../../hooks/useAdoption';
import { useLostPets } from '../../hooks/useLostPets';
import { useUIStore } from '../../store/uiStore';

type DiscoverMode = 'match' | 'adoption' | 'lost';

const CARD_WIDTH = Math.min(wp(85), 520);
const CARD_HEIGHT = CARD_WIDTH * 1.35;

export const DiscoverScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { activePet, discoverPets, loadDiscoverPets } = usePets();
  const { swipe } = useSwipe();
  const { isSwipeLimitReached } = useDailyLimits();
  const { isFiltersOpen, setFiltersOpen } = useUIStore();
  const { listings, loading: adoptionLoading, load: loadAdoption } = useAdoption();
  const { lostPets, loading: lostLoading, load: loadLost } = useLostPets();
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<DiscoverMode>('match');

  const load = useCallback(async () => {
    setLoading(true);
    try { await loadDiscoverPets(); } finally { setLoading(false); }
  }, [loadDiscoverPets]);

  // Reload whenever the active pet or filters change (load's identity tracks both)
  useEffect(() => { load(); }, [load]);

  const handleModeChange = (newMode: DiscoverMode) => {
    setMode(newMode);
    if (newMode === 'adoption') loadAdoption();
    if (newMode === 'lost') loadLost();
  };

  const handleSwipeLeft = async (pet: Pet) => { await swipe(pet.id, 'pass'); };
  const handleSwipeRight = async (pet: Pet) => {
    const matched = await swipe(pet.id, 'like');
    if (matched) Alert.alert(t('discover.matchTitle'), t('discover.matchBody', { name: pet.name }));
  };
  const handleSuperlike = async (pet: Pet) => {
    const matched = await swipe(pet.id, 'superlike');
    if (matched) Alert.alert(t('discover.superMatchTitle'), t('discover.matchBody', { name: pet.name }));
  };
  const handleTap = (pet: Pet) => navigation.navigate('PetDetail', { petId: pet.id });

  const renderMatchContent = () => {
    if (loading) return <LoadingSpinner fullscreen />;
    if (activePet && activePet.moderation_status === 'pending') {
      return (
        <EmptyState
          title={t('moderation.pendingTitle')}
          subtitle={t('moderation.pendingHint')}
          icon={<Hourglass size={rs(44)} color={colors.warning} strokeWidth={1.75} />}
        />
      );
    }
    if (activePet && activePet.moderation_status === 'rejected') {
      return (
        <EmptyState
          title={t('moderation.rejectedTitle')}
          subtitle={t('moderation.rejectedHint')}
          actionLabel={t('moderation.viewReason')}
          onAction={() => navigation.navigate('ModerationStatus', { petId: activePet.id })}
          icon={<Ban size={rs(44)} color={colors.danger} strokeWidth={1.75} />}
        />
      );
    }
    if (isSwipeLimitReached) {
      return (
        <EmptyState
          title={t('discover.swipeLimitReached')}
          subtitle={t('discover.swipeLimitHint')}
          actionLabel={t('discover.upgradeToPremium')}
          onAction={() => navigation.navigate('Paywall', {})}
        />
      );
    }
    if (discoverPets.length === 0) {
      return (
        <EmptyState
          title={t('discover.noMorePets')}
          subtitle={t('discover.noMorePetsHint')}
          actionLabel={t('discover.refresh')}
          onAction={load}
          icon={<PawPrint size={rs(44)} color={colors.primary} strokeWidth={1.75} />}
        />
      );
    }
    return (
      <View style={styles.cardArea}>
        <SwipeCardStack
          pets={discoverPets}
          onSwipeLeft={handleSwipeLeft}
          onSwipeRight={handleSwipeRight}
          onSuperlike={handleSuperlike}
          onTap={handleTap}
        />
        <View style={styles.actions}>
          <PressableScale
            style={[styles.actionBtn, styles.passBtn]}
            pressedScale={0.88}
            onPress={() => discoverPets[0] && handleSwipeLeft(discoverPets[0])}
            accessibilityLabel={t('petDetail.pass')}
            accessibilityRole="button"
          >
            <X size={rs(28)} color={colors.nopeRed} strokeWidth={2.5} />
          </PressableScale>
          <PressableScale
            style={[styles.actionBtn, styles.superBtn]}
            pressedScale={0.88}
            onPress={() => discoverPets[0] && handleSuperlike(discoverPets[0])}
            accessibilityLabel={t('petDetail.superlike')}
            accessibilityRole="button"
          >
            <Star size={rs(22)} color={colors.superlike} fill={colors.superlike} strokeWidth={2} />
          </PressableScale>
          <PressableScale
            style={[styles.actionBtn, styles.likeBtn]}
            pressedScale={0.88}
            onPress={() => discoverPets[0] && handleSwipeRight(discoverPets[0])}
            accessibilityLabel={t('petDetail.like')}
            accessibilityRole="button"
          >
            <Heart size={rs(28)} color={colors.white} fill={colors.white} strokeWidth={2} />
          </PressableScale>
        </View>
      </View>
    );
  };

  const renderContent = () => {
    if (mode === 'adoption') {
      if (adoptionLoading) return <LoadingSpinner fullscreen />;
      return (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <AdoptionCard
              listing={item}
              onPress={() => navigation.navigate('AdoptionDetail', { listingId: item.id })}
              onAdopt={() => navigation.navigate('AdoptionDetail', { listingId: item.id })}
            />
          )}
          contentContainerStyle={styles.modeList}
          showsVerticalScrollIndicator={false}
          onRefresh={loadAdoption}
          refreshing={adoptionLoading}
          ListHeaderComponent={
            <PressableScale style={styles.createModeBtn} onPress={() => navigation.navigate('CreateAdoption')} accessibilityLabel={t('adoption.create')} accessibilityRole="button">
              <Plus size={rs(16)} color={colors.adoption} strokeWidth={2.5} />
              <Text style={styles.createModeBtnText}>{t('adoption.create')}</Text>
            </PressableScale>
          }
          ListEmptyComponent={
            <EmptyState title={t('adoption.empty')} subtitle={t('adoption.emptyHint')} actionLabel={t('adoption.create')} onAction={() => navigation.navigate('CreateAdoption')} />
          }
        />
      );
    }

    if (mode === 'lost') {
      if (lostLoading) return <LoadingSpinner fullscreen />;
      return (
        <FlatList
          data={lostPets}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <LostPetCard
              lostPet={item}
              onPress={() => navigation.navigate('LostPetDetail', { lostPetId: item.id })}
              onSighting={() => navigation.navigate('ReportSighting', { lostPetId: item.id })}
            />
          )}
          contentContainerStyle={styles.modeList}
          showsVerticalScrollIndicator={false}
          onRefresh={loadLost}
          refreshing={lostLoading}
          ListHeaderComponent={
            <PressableScale style={[styles.createModeBtn, styles.createModeBtnLost]} onPress={() => navigation.navigate('CreateLostPet')} accessibilityLabel={t('lostPet.create')} accessibilityRole="button">
              <Plus size={rs(16)} color={colors.lostPet} strokeWidth={2.5} />
              <Text style={[styles.createModeBtnText, { color: colors.lostPet }]}>{t('lostPet.create')}</Text>
            </PressableScale>
          }
          ListEmptyComponent={
            <EmptyState title={t('lostPet.empty')} subtitle={t('lostPet.emptyHint')} actionLabel={t('lostPet.create')} onAction={() => navigation.navigate('CreateLostPet')} />
          }
        />
      );
    }

    return renderMatchContent();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <PawPrint size={rs(22)} color={colors.primary} strokeWidth={2.25} />
          <Text style={styles.title}>{t('discover.title')}</Text>
        </View>
        <TouchableOpacity onPress={() => setFiltersOpen(true)} style={styles.filterBtn} accessibilityLabel={t('discover.filters')}>
          <SlidersHorizontal size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Mode chips */}
      <View style={styles.modeRow}>
        {(['match', 'adoption', 'lost'] as DiscoverMode[]).map((m) => {
          const labels: Record<DiscoverMode, string> = {
            match: t('discover.title'),
            adoption: t('adoption.title'),
            lost: t('lostPet.title'),
          };
          const icons: Record<DiscoverMode, LucideIcon> = {
            match: PawPrint,
            adoption: Home,
            lost: Siren,
          };
          const activeColors: Record<DiscoverMode, string> = {
            match: colors.primary,
            adoption: colors.adoption,
            lost: colors.lostPet,
          };
          const isActive = mode === m;
          const ModeIcon = icons[m];
          return (
            <PressableScale
              key={m}
              style={[
                styles.modeChip,
                isActive && { backgroundColor: activeColors[m], borderColor: activeColors[m] },
              ]}
              onPress={() => handleModeChange(m)}
              accessibilityLabel={labels[m]}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
            >
              <ModeIcon
                size={rs(14)}
                color={isActive ? colors.white : colors.textSecondary}
                strokeWidth={2.25}
              />
              <Text style={[styles.modeChipText, isActive && styles.modeChipTextActive]}>
                {labels[m]}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      {/* Success Stories banner */}
      <TouchableOpacity
        style={styles.successBanner}
        onPress={() => navigation.navigate('SuccessStories')}
        accessibilityLabel={t('successStories.banner')}
        accessibilityRole="button"
      >
        <Trophy size={rs(20)} color={colors.warning} strokeWidth={2} />
        <View style={styles.successBannerText}>
          <Text style={styles.successBannerTitle}>{t('successStories.banner')}</Text>
          <Text style={styles.successBannerSub}>{t('successStories.bannerSub')}</Text>
        </View>
        <ChevronRight size={rs(20)} color={colors.textMuted} strokeWidth={2} />
      </TouchableOpacity>

      {renderContent()}

      <BottomSheet visible={isFiltersOpen} onClose={() => setFiltersOpen(false)}>
        <FiltersScreen onApply={() => { setFiltersOpen(false); load(); }} />
      </BottomSheet>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: rs(22), fontWeight: '800', color: colors.textPrimary },
  filterBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,215,0,0.15)',
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.4)',
  },
  successBannerText: { flex: 1 },
  successBannerTitle: { fontSize: rs(13), fontWeight: '700', color: colors.textPrimary },
  successBannerSub: { fontSize: rs(11), color: colors.textSecondary },
  cardArea: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  actions: { flexDirection: 'row', gap: 20, alignItems: 'center' },
  actionBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    ...shadow.medium,
  },
  passBtn: {},
  superBtn: { width: 52, height: 52, borderRadius: 26 },
  likeBtn: { backgroundColor: colors.primary, ...shadow.clayPrimary },
  modeRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginBottom: 8 },
  modeChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  modeChipText: { fontSize: rs(11), fontWeight: '700', color: colors.textSecondary },
  modeChipTextActive: { color: colors.white },
  modeList: { padding: 16, gap: 12 },
  createModeBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.adoptionSoft,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(108,99,255,0.2)',
    marginBottom: 8,
  },
  createModeBtnLost: {
    backgroundColor: colors.lostPetSoft,
    borderColor: 'rgba(229,57,53,0.2)',
  },
  createModeBtnText: { fontSize: rs(14), fontWeight: '700', color: colors.adoption },
});
