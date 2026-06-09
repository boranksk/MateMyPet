import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  Share,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Plus } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { PetStory } from '../../types/database';
import { StoryCard } from '../../components/stories/StoryCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { useStories } from '../../hooks/useStories';
import { incrementViews } from '../../api/stories';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';

const { height } = Dimensions.get('window');

type TabMode = 'explore' | 'following';

export const StoriesScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [tab, setTab] = useState<TabMode>('explore');

  const exploreHook = useStories('explore');
  const followingHook = useStories('following');
  const active = tab === 'explore' ? exploreHook : followingHook;

  const viewedIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (tab === 'explore') {
      if (exploreHook.stories.length === 0) exploreHook.load(true);
    } else {
      if (followingHook.stories.length === 0) followingHook.load(true);
    }
  }, [tab]);

  const handleViewableChange = useCallback(
    ({ viewableItems }: { viewableItems: Array<{ item: PetStory }> }) => {
      viewableItems.forEach(({ item }) => {
        if (!viewedIds.current.has(item.id)) {
          viewedIds.current.add(item.id);
          incrementViews(item.id).catch(() => {});
        }
      });
    },
    []
  );

  const handleShare = useCallback(async (story: PetStory) => {
    const pet = (story as PetStory & { pet?: { name: string } }).pet;
    await Share.share({
      message: `🐾 ${pet?.name ?? 'MateMyPet'} — ${story.caption ?? ''}\nmatemypet.app`,
    });
  }, []);

  return (
    <View style={styles.container}>
      {/* Tabs overlay */}
      <SafeAreaView style={styles.topBar} edges={['top']}>
        <View style={styles.tabs}>
          <TouchableOpacity
            onPress={() => setTab('explore')}
            style={[styles.tab, tab === 'explore' && styles.tabActive]}
            accessibilityLabel={t('stories.explore')}
            accessibilityRole="tab"
          >
            <Text style={[styles.tabText, tab === 'explore' && styles.tabTextActive]}>
              {t('stories.explore')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTab('following')}
            style={[styles.tab, tab === 'following' && styles.tabActive]}
            accessibilityLabel={t('stories.following')}
            accessibilityRole="tab"
          >
            <Text style={[styles.tabText, tab === 'following' && styles.tabTextActive]}>
              {t('stories.following')}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => navigation.navigate('CreateStory')}
          accessibilityLabel={t('stories.create')}
          accessibilityRole="button"
        >
          <Plus size={22} color={colors.white} />
        </TouchableOpacity>
      </SafeAreaView>

      {active.loading && active.stories.length === 0 ? (
        <LoadingSpinner fullscreen />
      ) : (
        <FlatList
          data={active.stories}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <StoryCard
              story={item}
              liked={active.likedIds.has(item.id)}
              onLike={() => active.toggleLike(item.id)}
              onShare={() => handleShare(item)}
            />
          )}
          pagingEnabled
          snapToInterval={height}
          snapToAlignment="start"
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          onViewableItemsChanged={handleViewableChange}
          viewabilityConfig={{ itemVisiblePercentThreshold: 70 }}
          onEndReached={active.loadMore}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={
            <View style={styles.emptyWrapper}>
              <EmptyState
                title={t('stories.empty')}
                subtitle={t('stories.emptyHint')}
                actionLabel={t('stories.create')}
                onAction={() => navigation.navigate('CreateStory')}
              />
            </View>
          }
          onRefresh={() => active.load(true)}
          refreshing={active.loading}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.textPrimary },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
    justifyContent: 'space-between',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 20,
    padding: 3,
    gap: 2,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 18,
  },
  tabActive: { backgroundColor: colors.white },
  tabText: { fontSize: rs(13), fontWeight: '600', color: 'rgba(255,255,255,0.8)' },
  tabTextActive: { color: colors.textPrimary },
  createBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrapper: { height, justifyContent: 'center' },
});
