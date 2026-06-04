import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SlidersHorizontal, RefreshCw } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/app';
import { Pet } from '../../types/database';
import { SwipeCardStack } from '../../components/cards/SwipeCardStack';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { BottomSheet } from '../../components/common/BottomSheet';
import { FiltersScreen } from '../shared/FiltersScreen';
import { colors } from '../../theme/colors';
import { rs, wp, isTablet } from '../../hooks/useResponsive';
import { usePets } from '../../hooks/usePets';
import { useSwipe } from '../../hooks/useSwipe';
import { useDailyLimits } from '../../hooks/useDailyLimits';
import { usePetStore } from '../../store/petStore';
import { useUIStore } from '../../store/uiStore';

const CARD_WIDTH = Math.min(wp(85), 520);
const CARD_HEIGHT = CARD_WIDTH * 1.35;

export const DiscoverScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { discoverPets, loadDiscoverPets } = usePets();
  const { swipe } = useSwipe();
  const { isSwipeLimitReached } = useDailyLimits();
  const { isFiltersOpen, setFiltersOpen } = useUIStore();
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try { await loadDiscoverPets(); } finally { setLoading(false); }
  }, [loadDiscoverPets]);

  useEffect(() => { load(); }, []);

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

  const renderContent = () => {
    if (loading) return <LoadingSpinner fullscreen />;
    if (isSwipeLimitReached) {
      return (
        <EmptyState
          title={t('discover.swipeLimitReached')}
          subtitle="Yarın tekrar gel veya Premium'a geç"
          actionLabel={t('discover.upgradeToPremium')}
          onAction={() => navigation.navigate('Paywall')}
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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🐾 {t('discover.title')}</Text>
        <TouchableOpacity onPress={() => setFiltersOpen(true)} style={styles.filterBtn} accessibilityLabel={t('discover.filters')}>
          <SlidersHorizontal size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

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
  cardArea: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  actions: { flexDirection: 'row', gap: 20, alignItems: 'center' },
  actionBtn: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, backgroundColor: colors.white },
  passBtn: {},
  superBtn: { width: 52, height: 52, borderRadius: 26 },
  likeBtn: {},
  actionEmoji: { fontSize: rs(26) },
});
