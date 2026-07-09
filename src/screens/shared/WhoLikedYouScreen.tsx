import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft, Crown } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { Pet } from '../../types/database';
import { PetAvatar } from '../../components/common/PetAvatar';
import { BlurredCard } from '../../components/common/BlurredCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { usePremium } from '../../hooks/usePremium';
import { usePetStore } from '../../store/petStore';
import { supabase } from '../../api/supabase';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius, shadow } from '../../theme/spacing';
import { formatAge } from '../../utils/date';

export const WhoLikedYouScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isPremium, showPaywall } = usePremium();
  const activePet = usePetStore((s) => s.activePet);
  const [likers, setLikers] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!activePet) return;
    const fetch = async () => {
      setLoading(true);
      try {
        const { data } = await supabase
          .from('swipes')
          .select('swiper_pet_id, pets!swiper_pet_id(*)')
          .eq('swiped_pet_id', activePet.id)
          .eq('direction', 'like')
          .order('created_at', { ascending: false })
          .limit(isPremium ? 50 : 10);

        const pets = ((data ?? []) as unknown as { pets: Pet }[]).map((d) => d.pets).filter(Boolean);
        setCount(data?.length ?? 0);
        setLikers(pets);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [activePet, isPremium]);

  const renderPetCard = ({ item }: { item: Pet }) => {
    const age = formatAge(item.dob, t);
    return (
      <TouchableOpacity
        style={styles.petCard}
        onPress={() => isPremium
          ? navigation.navigate('PetDetail', { petId: item.id })
          : showPaywall('who_liked_you')}
        accessibilityLabel={item.name}
        accessibilityRole="button"
      >
        <PetAvatar uri={item.photos[0] ?? null} name={item.name} size={56} />
        <View style={styles.petInfo}>
          <Text style={styles.petName}>{item.name}</Text>
          <Text style={styles.petMeta}>{age}{item.breed ? ` · ${item.breed}` : ''}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) return <LoadingSpinner fullscreen />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          accessibilityLabel={t('common.back')}
          accessibilityRole="button"
        >
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>{t('whoLikedYou.title')}</Text>
          {count > 0 && (
            <Text style={styles.subtitle}>{count} {t('whoLikedYou.pets')}</Text>
          )}
        </View>
        <View style={styles.backBtn} />
      </View>

      {!isPremium && count > 0 && (
        <TouchableOpacity
          style={styles.premiumBanner}
          onPress={() => showPaywall('who_liked_you')}
          accessibilityLabel={t('premium.unlockWithPremium')}
          accessibilityRole="button"
        >
          <Crown size={rs(16)} color={colors.primary} strokeWidth={2.25} />
          <Text style={styles.premiumBannerText}>{t('whoLikedYou.unlockAll', { count })}</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={likers}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => {
          if (!isPremium && index >= 3) {
            return (
              <BlurredCard onUnlock={() => showPaywall('who_liked_you')}>
                {renderPetCard({ item })}
              </BlurredCard>
            );
          }
          return renderPetCard({ item });
        }}
        contentContainerStyle={[styles.list, isTablet && styles.listTablet]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            title={t('whoLikedYou.empty')}
            subtitle={t('whoLikedYou.emptyHint')}
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center', gap: 2 },
  title: { fontSize: rs(20), fontWeight: '800', color: colors.textPrimary },
  subtitle: { fontSize: rs(13), color: colors.textSecondary },
  premiumBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: `${colors.primary}15`,
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1.5,
    borderColor: `${colors.primary}30`,
  },
  premiumBannerText: { fontSize: rs(13), fontWeight: '700', color: colors.primary, textAlign: 'center' },
  list: { paddingHorizontal: 20, paddingVertical: 8, gap: 8 },
  listTablet: { maxWidth: 560, alignSelf: 'center', width: '100%' },
  petCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: 12,
    ...shadow.soft,
  },
  petInfo: { flex: 1, gap: 2 },
  petName: { fontSize: rs(16), fontWeight: '700', color: colors.textPrimary },
  petMeta: { fontSize: rs(13), color: colors.textSecondary },
});
