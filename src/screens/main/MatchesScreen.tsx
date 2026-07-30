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
import { PawPrint, HeartHandshake, ShieldCheck, ShieldAlert, Settings } from 'lucide-react-native';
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
import { useAuthStore } from '../../store/authStore';
import { formatMessageTime } from '../../utils/date';

export const MatchesScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { matches, loadMatches } = useMatches();
  const { activePet, myPets } = usePets();
  const myUserId = useAuthStore((s) => s.supabaseUser?.id);

  const getPreview = (match: Match): { text: string; unread: boolean } => {
    const lastMessage = match.last_message;
    if (!lastMessage) return { text: t('matches.noMessagesYet'), unread: false };
    const text =
      lastMessage.message_type === 'meetup'
        ? t('chat.meetupProposal')
        : lastMessage.message_type === 'image'
          ? t('matches.photoMessage')
          : lastMessage.content ?? '';
    const unread = !lastMessage.is_read && lastMessage.sender_id !== myUserId;
    return { text, unread };
  };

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
          {isRejected ? (
            <ShieldAlert size={rs(26)} color={colors.danger} strokeWidth={2} />
          ) : (
            <ShieldCheck size={rs(26)} color={colors.secondaryDark} strokeWidth={2} />
          )}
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

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>{t('matches.title')}</Text>
      <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={styles.settingsBtn} accessibilityLabel={t('profile.settings')} accessibilityRole="button">
        <Settings size={rs(22)} color={colors.textPrimary} />
      </TouchableOpacity>
    </View>
  );

  if (matches.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        {renderHeader()}
        {renderSystemRow()}
        <EmptyState
          title={t('matches.noMatches')}
          subtitle={t('matches.noMatchesHint')}
          actionLabel={t('matches.startDiscover')}
          onAction={() => navigation.navigate('Discover' as never)}
          icon={<HeartHandshake size={rs(44)} color={colors.primary} strokeWidth={1.75} />}
        />
      </SafeAreaView>
    );
  }

  const renderConversation = ({ item }: ListRenderItemInfo<Match>) => {
    const other = getOtherPet(item);
    if (!other) return null;
    const isOld = item.created_at && new Date(item.created_at).getTime() < TWO_MONTHS_AGO;
    const { text: previewText, unread } = getPreview(item);
    return (
      <View>
        <TouchableOpacity style={styles.convRow} onPress={() => openChat(item)} accessibilityLabel={other.name}>
          <PetAvatar uri={other.photos[0] ?? null} name={other.name} size={56} />
          <View style={styles.convInfo}>
            <View style={styles.convTopRow}>
              <Text style={styles.convName}>{other.name}</Text>
              {item.last_message_at && (
                <Text style={styles.convTime}>{formatMessageTime(item.last_message_at)}</Text>
              )}
            </View>
            <Text style={[styles.convPreview, unread && styles.convPreviewUnread]} numberOfLines={1}>
              {previewText}
            </Text>
          </View>
          {unread && <View style={styles.unreadDot} />}
        </TouchableOpacity>
        {isOld && (
          <TouchableOpacity
            style={styles.puppyNewsBtn}
            onPress={() => navigation.navigate('CreateSuccessStory', { matchId: item.id })}
            accessibilityLabel={t('successStories.bannerSub')}
            accessibilityRole="button"
          >
            <PawPrint size={rs(12)} color={colors.secondaryDark} strokeWidth={2.25} />
            <Text style={styles.puppyNewsText}>{t('successStories.create')}</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontSize: rs(22), fontWeight: '800', color: colors.textPrimary },
  settingsBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: rs(15), fontWeight: '700', color: colors.textSecondary, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  newMatchList: { paddingHorizontal: 20, gap: 16, paddingBottom: 8 },
  convRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, gap: 14 },
  convTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  convTime: { fontSize: rs(12), color: colors.textMuted },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  systemRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, gap: 14 },
  systemAvatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: `${colors.secondary}20`, alignItems: 'center', justifyContent: 'center' },
  systemAvatarRejected: { backgroundColor: `${colors.danger}20` },
  convInfo: { flex: 1 },
  convName: { fontSize: rs(16), fontWeight: '700', color: colors.textPrimary },
  convPreview: { fontSize: rs(13), color: colors.textSecondary, marginTop: 2 },
  convPreviewUnread: { color: colors.textPrimary, fontWeight: '600' },
  puppyNewsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginBottom: 4,
    backgroundColor: `${colors.secondary}15`,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignSelf: 'flex-start',
  },
  puppyNewsText: { fontSize: rs(12), fontWeight: '600', color: colors.secondaryDark },
});
