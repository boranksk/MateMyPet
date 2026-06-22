import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/app';
import { Match } from '../../types/database';
import { PetAvatar } from '../../components/common/PetAvatar';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../theme/colors';
import { rs, isTablet } from '../../hooks/useResponsive';
import { useMatches } from '../../hooks/useMatches';
import { usePets } from '../../hooks/usePets';
import { formatMessageTime } from '../../utils/date';

export const MatchesScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { matches, loadMatches } = useMatches();
  const { activePet, myPets } = usePets();

  useEffect(() => { loadMatches(); }, []);

  const reviewPet = myPets.find((p) => p.moderation_status === 'pending' || p.moderation_status === 'rejected');

  const renderSystemRow = () => {
    if (!reviewPet) return null;
    const isRejected = reviewPet.moderation_status === 'rejected';
    return (
      <TouchableOpacity
        style={styles.systemRow}
        onPress={() => navigation.navigate('ModerationStatus', { petId: reviewPet.id })}
        accessibilityLabel={t('moderation.teamName')}
        accessibilityRole="button"
      >
        <View style={[styles.systemAvatar, isRejected && styles.systemAvatarRejected]}>
          <Text style={styles.systemAvatarEmoji}>🐾</Text>
        </View>
        <View style={styles.convInfo}>
          <Text style={styles.convName}>{t('moderation.teamName')}</Text>
          <Text style={styles.convPreview} numberOfLines={1}>
            {t(isRejected ? 'moderation.systemPreviewRejected' : 'moderation.systemPreviewPending')}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const getOtherPet = (match: Match) => {
    if (!activePet) return match.pet1 ?? match.pet2;
    return match.pet1_id === activePet.id ? match.pet2 : match.pet1;
  };

  const TWO_MONTHS_AGO = Date.now() - 60 * 24 * 60 * 60 * 1000;
  const newMatches = matches.filter((m) => !m.last_message_at);
  const conversations = matches.filter((m) => !!m.last_message_at);
  const oldMatches = matches.filter(
    (m) => m.created_at && new Date(m.created_at).getTime() < TWO_MONTHS_AGO
  );

  const openChat = (match: Match) => {
    const other = getOtherPet(match);
    if (!other) return;
    navigation.navigate('Chat', {
      matchId: match.id,
      petName: other.name,
      petPhoto: other.photos[0] ?? '',
    });
  };

  if (matches.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}><Text style={styles.title}>{t('matches.title')}</Text></View>
        {renderSystemRow()}
        <EmptyState
          title={t('matches.noMatches')}
          subtitle={t('matches.noMatchesHint')}
          actionLabel={t('matches.startDiscover')}
          onAction={() => navigation.navigate('Discover' as never)}
          icon={<Text style={{ fontSize: rs(48) }}>💕</Text>}
        />
      </SafeAreaView>
    );
  }

  const renderConversation = ({ item }: ListRenderItemInfo<Match>) => {
    const other = getOtherPet(item);
    if (!other) return null;
    const isOld = item.created_at && new Date(item.created_at).getTime() < TWO_MONTHS_AGO;
    return (
      <View>
        <TouchableOpacity style={styles.convRow} onPress={() => openChat(item)} accessibilityLabel={other.name}>
          <PetAvatar uri={other.photos[0] ?? null} name={other.name} size={56} />
          <View style={styles.convInfo}>
            <Text style={styles.convName}>{other.name}</Text>
            <Text style={styles.convPreview} numberOfLines={1}>
              {item.last_message_at ? formatMessageTime(item.last_message_at) : ''}
            </Text>
          </View>
        </TouchableOpacity>
        {isOld && (
          <TouchableOpacity
            style={styles.puppyNewsBtn}
            onPress={() => navigation.navigate('CreateSuccessStory', { matchId: item.id })}
            accessibilityLabel={t('successStories.bannerSub')}
            accessibilityRole="button"
          >
            <Text style={styles.puppyNewsText}>🐾 {t('successStories.create')}</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}><Text style={styles.title}>{t('matches.title')}</Text></View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {renderSystemRow()}
        {newMatches.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>{t('matches.newMatches')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.newMatchList}>
              {newMatches.map((m) => {
                const other = getOtherPet(m);
                if (!other) return null;
                return (
                  <TouchableOpacity key={m.id} onPress={() => openChat(m)} accessibilityLabel={other.name}>
                    <PetAvatar uri={other.photos[0] ?? null} name={other.name} size={64} showName />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}
        {conversations.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>{t('matches.messages')}</Text>
            {conversations.map((item) => (
              <View key={item.id}>{renderConversation({ item } as ListRenderItemInfo<Match>)}</View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontSize: rs(22), fontWeight: '800', color: colors.textPrimary },
  sectionTitle: { fontSize: rs(15), fontWeight: '700', color: colors.textSecondary, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  newMatchList: { paddingHorizontal: 20, gap: 16, paddingBottom: 8 },
  convRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, gap: 14 },
  systemRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, gap: 14 },
  systemAvatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: `${colors.secondary}20`, alignItems: 'center', justifyContent: 'center' },
  systemAvatarRejected: { backgroundColor: `${colors.danger}20` },
  systemAvatarEmoji: { fontSize: rs(26) },
  convInfo: { flex: 1 },
  convName: { fontSize: rs(16), fontWeight: '700', color: colors.textPrimary },
  convPreview: { fontSize: rs(13), color: colors.textSecondary, marginTop: 2 },
  puppyNewsBtn: {
    marginHorizontal: 20,
    marginBottom: 4,
    backgroundColor: `${colors.secondary}15`,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignSelf: 'flex-start',
  },
  puppyNewsText: { fontSize: rs(12), fontWeight: '600', color: colors.secondary },
});
