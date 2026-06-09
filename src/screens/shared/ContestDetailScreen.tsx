import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft, Plus } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { EntryCard } from '../../components/contests/EntryCard';
import { Leaderboard } from '../../components/contests/Leaderboard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { useContestEntries } from '../../hooks/useContests';
import { getContestById } from '../../api/contests';
import { Contest } from '../../types/database';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';
import i18n from '../../i18n';

type RouteType = RouteProp<RootStackParamList, 'ContestDetail'>;

export const ContestDetailScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteType>();
  const { contestId } = route.params;

  const [contest, setContest] = React.useState<Contest | null>(null);
  const { entries, loading, votedIds, load, toggleVote } = useContestEntries(contestId);

  useEffect(() => {
    getContestById(contestId).then(setContest);
    load();
  }, [contestId]);

  if (!contest || loading) return <LoadingSpinner fullscreen />;

  const title = i18n.language === 'tr' ? contest.title_tr : contest.title_en;
  const canSubmit = contest.status === 'submissions';
  const canVote = contest.status === 'voting';
  const isEnded = contest.status === 'ended';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} accessibilityLabel={t('common.back')}>
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>{contest.theme_emoji} {title}</Text>
        {canSubmit && (
          <TouchableOpacity
            onPress={() => navigation.navigate('SubmitEntry', { contestId })}
            style={styles.backBtn}
            accessibilityLabel={t('contests.submit')}
            accessibilityRole="button"
          >
            <Plus size={22} color={colors.primary} />
          </TouchableOpacity>
        )}
        {!canSubmit && <View style={styles.backBtn} />}
      </View>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[styles.list, isTablet && styles.listTablet]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            {isEnded && entries.length > 0 && <Leaderboard entries={entries} />}
            {canVote && (
              <View style={styles.votingBanner}>
                <Text style={styles.votingBannerText}>🗳️ {t('contests.votingOpen')}</Text>
              </View>
            )}
          </View>
        }
        renderItem={({ item, index }) => (
          <EntryCard
            entry={item}
            hasVoted={votedIds.has(item.id)}
            canVote={canVote}
            rank={isEnded ? index + 1 : undefined}
            onVote={() => toggleVote(item.id, contest.status)}
            onPress={() => {}}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title={t('contests.noEntries')}
            subtitle={canSubmit ? t('contests.beFirst') : t('contests.comingSoon')}
            actionLabel={canSubmit ? t('contests.submit') : undefined}
            onAction={canSubmit ? () => navigation.navigate('SubmitEntry', { contestId }) : undefined}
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
  title: { flex: 1, fontSize: rs(17), fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  list: { padding: 16, gap: 12 },
  listTablet: { maxWidth: 680, alignSelf: 'center', width: '100%' },
  listHeader: { gap: 12, marginBottom: 4 },
  row: { gap: 12 },
  votingBanner: {
    backgroundColor: `${colors.primary}12`,
    borderRadius: radius.md,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: `${colors.primary}30`,
  },
  votingBannerText: { fontSize: rs(14), fontWeight: '700', color: colors.primary },
});
