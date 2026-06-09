import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Plus, ChevronLeft } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { AdoptionCard } from '../../components/cards/AdoptionCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { useAdoption } from '../../hooks/useAdoption';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';

export const AdoptionListingScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { listings, loading, load } = useAdoption();

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingSpinner fullscreen />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} accessibilityLabel={t('common.back')}>
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>{t('adoption.title')}</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('CreateAdoption')}
          style={styles.backBtn}
          accessibilityLabel={t('adoption.create')}
          accessibilityRole="button"
        >
          <Plus size={22} color="#6C63FF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={listings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AdoptionCard
            listing={item}
            onPress={() => navigation.navigate('AdoptionDetail', { listingId: item.id })}
            onAdopt={() => Alert.alert(t('adoption.contactTitle'), item.pet_name, [
              { text: t('common.cancel'), style: 'cancel' },
              { text: t('adoption.adopt'), style: 'default', onPress: () => {} },
            ])}
          />
        )}
        contentContainerStyle={[styles.list, isTablet && styles.listTablet]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        ListEmptyComponent={
          <EmptyState
            title={t('adoption.empty')}
            subtitle={t('adoption.emptyHint')}
            actionLabel={t('adoption.create')}
            onAction={() => navigation.navigate('CreateAdoption')}
          />
        }
        onRefresh={load}
        refreshing={loading}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: rs(20), fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  list: { paddingHorizontal: 20, paddingVertical: 12, gap: 16 },
  listTablet: { maxWidth: 640, alignSelf: 'center', width: '100%' },
});
