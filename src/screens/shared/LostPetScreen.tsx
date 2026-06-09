import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Plus, ChevronLeft } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { LostPetCard } from '../../components/cards/LostPetCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { useLostPets } from '../../hooks/useLostPets';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';

export const LostPetScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { lostPets, loading, load } = useLostPets();

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingSpinner fullscreen />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} accessibilityLabel={t('common.back')}>
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>{t('lostPet.title')}</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('CreateLostPet')}
          style={styles.backBtn}
          accessibilityLabel={t('lostPet.create')}
          accessibilityRole="button"
        >
          <Plus size={22} color="#E53935" />
        </TouchableOpacity>
      </View>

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
        contentContainerStyle={[styles.list, isTablet && styles.listTablet]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        ListEmptyComponent={
          <EmptyState
            title={t('lostPet.empty')}
            subtitle={t('lostPet.emptyHint')}
            actionLabel={t('lostPet.create')}
            onAction={() => navigation.navigate('CreateLostPet')}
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
