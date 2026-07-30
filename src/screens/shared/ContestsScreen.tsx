import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { ContestCard } from '../../components/contests/ContestCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { useContests } from '../../hooks/useContests';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';

export const ContestsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { contests, loading, load } = useContests();

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingSpinner fullscreen />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {navigation.canGoBack() ? (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} accessibilityLabel={t('common.back')}>
            <ChevronLeft size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backBtn} />
        )}
        <Text style={styles.title}>{t('contests.title')}</Text>
        <View style={styles.backBtn} />
      </View>

      <Text style={styles.subtitle}>{t('contests.subtitle')}</Text>

      <FlatList
        data={contests}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ContestCard
            contest={item}
            onPress={() => navigation.navigate('ContestDetail', { contestId: item.id })}
          />
        )}
        contentContainerStyle={[styles.list, isTablet && styles.listTablet]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={
          <EmptyState
            title={t('contests.empty')}
            subtitle={t('contests.emptyHint')}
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
  subtitle: { fontSize: rs(13), color: colors.textSecondary, textAlign: 'center', marginHorizontal: 20, marginBottom: 12 },
  list: { paddingHorizontal: 20, paddingVertical: 8, gap: 12 },
  listTablet: { maxWidth: 640, alignSelf: 'center', width: '100%' },
});
