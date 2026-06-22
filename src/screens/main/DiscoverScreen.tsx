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
import { SlidersHorizontal } from 'lucide-react-native';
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

  useEffect(() => { load(); }, []);

  const handleModeChange = (newMode: DiscoverMode) => {
    setMode(newMode);
    if (newMode === 'adoption') loadAdoption();
    if (newMode === 'lost') loadLost();
  };

  const handleSwipeLeft = async (pet: Pet) => { await swipe(pet.id, 'pass'); };
  const handleSwipeRight = async (pet: Pet) => {
    const matched = await swipe(pet.id, 'like');
    if (matched) Alert.alert('🎉 Eşleşme!', `${pet.name} ile eşleştin!`);
  };
  const handleSuperlike = async (pet: Pet) => {
    const matched = await swipe(pet.id, 'superlike');
    if (matched) Alert.alert('⭐ Süper Eşleşme!', `${pet.name} ile eşleştin!`);
  };
  const handleTap = (pet: Pet) => navigation.navigate('PetDetail', { petId: pet.id });

  const renderMatchContent = () => {
    if (loading) return <LoadingSpinner fullscreen />;
    if (activePet && activePet.moderation_status === 'pending') {
      return (
        <EmptyState
          title={t('moderation.pendingTitle')}
          subtitle={t('moderation.pendingHint')}
          icon={<Text style={{ fontSize: rs(48) }}>⏳</Text>}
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
          icon={<Text style={{ fontSize: rs(48) }}>🚫</Text>}
        />
      );
    }
    if (isSwipeLimitReached) {
      return (
        <EmptyState
          title={t('discover.swipeLimitReached')}
          subtitle="Yarın tekrar gel veya Premium'a geç"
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
          icon={<Text style={{ fontSize: rs(48) }}>🐾</Text>}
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
          <TouchableOpacity style={[styles.actionBtn, styles.passBtn]} onPress={() => discoverPets[0] && handleSwipeLeft(discoverPets[0])} accessibilityLabel={t('petDetail.pass')}>
            <Text style={styles.actionEmoji}>❌</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.superBtn]} onPress={() => discoverPets[0] && handleSuperlike(discoverPets[0])} accessibilityLabel={t('petDetail.superlike')}>
            <Text style={styles.actionEmoji}>⭐</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.likeBtn]} onPress={() => discoverPets[0] && handleSwipeRight(discoverPets[0])} accessibilityLabel={t('petDetail.like')}>
            <Text style={styles.actionEmoji}>❤️</Text>
          </TouchableOpacity>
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
            <TouchableOpacity style={styles.createModeBtn} onPress={() => navigation.navigate('CreateAdoption')} accessibilityLabel={t('adoption.create')}>
              <Text style={styles.createModeBtnText}>+ {t('adoption.create')}</Text>
            </TouchableOpacity>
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
            <TouchableOpacity style={[styles.createModeBtn, styles.createModeBtnLost]} onPress={() => navigation.navigate('CreateLostPet')} accessibilityLabel={t('lostPet.create')}>
              <Text style={[styles.createModeBtnText, { color: '#E53935' }]}>+ {t('lostPet.create')}</Text>
            </TouchableOpacity>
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
        <Text style={styles.title}>🐾 {t('discover.title')}</Text>
        <TouchableOpacity onPress={() => setFiltersOpen(true)} style={styles.filterBtn} accessibilityLabel={t('discover.filters')}>
          <SlidersHorizontal size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Mode chips */}
      <View style={styles.modeRow}>
        {(['match', 'adoption', 'lost'] as DiscoverMode[]).map((m) => {
          const labels: Record<DiscoverMode, string> = {
            match: '🐾 ' + t('discover.title'),
            adoption: '🏠 ' + t('adoption.title'),
            lost: '🚨 ' + t('lostPet.title'),
          };
          return (
            <TouchableOpacity
              key={m}
              style={[styles.modeChip, mode === m && styles.modeChipActive]}
              onPress={() => handleModeChange(m)}
              accessibilityLabel={labels[m]}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === m }}
            >
              <Text style={[styles.modeChipText, mode === m && styles.modeChipTextActive]}>
                {labels[m]}
              </Text>
            </TouchableOpacity>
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
        <Text style={styles.successBannerEmoji}>🏆</Text>
        <View style={styles.successBannerText}>
          <Text style={styles.successBannerTitle}>{t('successStories.banner')}</Text>
          <Text style={styles.successBannerSub}>{t('successStories.bannerSub')}</Text>
        </View>
        <Text style={styles.successBannerArrow}>›</Text>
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
  successBannerEmoji: { fontSize: rs(20) },
  successBannerText: { flex: 1 },
  successBannerTitle: { fontSize: rs(13), fontWeight: '700', color: colors.textPrimary },
  successBannerSub: { fontSize: rs(11), color: colors.textSecondary },
  successBannerArrow: { fontSize: rs(20), color: colors.textMuted, fontWeight: '300' },
  cardArea: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  actions: { flexDirection: 'row', gap: 20, alignItems: 'center' },
  actionBtn: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, backgroundColor: colors.white },
  passBtn: {},
  superBtn: { width: 52, height: 52, borderRadius: 26 },
  likeBtn: {},
  actionEmoji: { fontSize: rs(26) },
  modeRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginBottom: 8 },
  modeChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  modeChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  modeChipText: { fontSize: rs(11), fontWeight: '700', color: colors.textSecondary },
  modeChipTextActive: { color: colors.white },
  modeList: { padding: 16, gap: 12 },
  createModeBtn: {
    backgroundColor: 'rgba(108,99,255,0.08)',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(108,99,255,0.2)',
    marginBottom: 8,
  },
  createModeBtnLost: {
    backgroundColor: 'rgba(229,57,53,0.08)',
    borderColor: 'rgba(229,57,53,0.2)',
  },
  createModeBtnText: { fontSize: rs(14), fontWeight: '700', color: '#6C63FF' },
});
