import React, { useEffect } from 'react';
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
import { Plus, ChevronLeft } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { SuccessStoryCard } from '../../components/stories/SuccessStoryCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { useSuccessStories } from '../../hooks/useSuccessStories';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';

export const SuccessStoriesScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { stories, loading, error, likedIds, load, toggleLike } = useSuccessStories(false);

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingSpinner fullscreen />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          accessibilityLabel={t('common.back')}
          accessibilityRole="button"
          style={styles.backBtn}
        >
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>{t('successStories.title')}</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('CreateSuccessStory', {})}
          accessibilityLabel={t('successStories.create')}
          accessibilityRole="button"
          style={styles.createBtn}
        >
          <Plus size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <Text style={styles.subtitle}>{t('successStories.subtitle')}</Text>

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{t('common.error')}</Text>
          <TouchableOpacity onPress={load} accessibilityRole="button" accessibilityLabel={t('common.retry')}>
            <Text style={styles.retryText}>{t('common.retry')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={stories}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.list,
            isTablet && styles.listTablet,
          ]}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => (
            <SuccessStoryCard
              story={item}
              liked={likedIds.has(item.id)}
              onLike={() => toggleLike(item.id)}
              onPress={() => {}}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              title={t('successStories.empty')}
              subtitle={t('successStories.emptyHint')}
              actionLabel={t('successStories.create')}
              onAction={() => navigation.navigate('CreateSuccessStory', {})}
            />
          }
          onRefresh={load}
          refreshing={loading}
        />
      )}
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
    gap: 8,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: rs(20), fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  createBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  subtitle: {
    fontSize: rs(13),
    color: colors.textSecondary,
    textAlign: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  list: { paddingVertical: 12, paddingHorizontal: 20, gap: 16 },
  listTablet: { maxWidth: 640, alignSelf: 'center', width: '100%' },
  separator: { height: 0 },
  errorContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  errorText: { fontSize: rs(15), color: colors.textSecondary },
  retryText: { fontSize: rs(14), color: colors.primary, fontWeight: '600' },
});
