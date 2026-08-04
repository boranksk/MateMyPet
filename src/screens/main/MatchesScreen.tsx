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

  const getPreview = (match: Match): { text: string; unreadCount: number } => {
    const lastMessage = match.last_message;
    const text = !lastMessage
      ? t('matches.noMessagesYet')
      : lastMessage.message_type === 'meetup'
        ? t('chat.meetupProposal')
        : lastMessage.message_type === 'image'
          ? t('matches.photoMessage')
          : lastMessage.content ?? '';
    return { text, unreadCount: match.unread_count ?? 0 };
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

  const getDisplay = (match: Match): { name: string; photo: string | null } | null => {
    if (match.context === 'match') {
      const other = !activePet ? (match.pet1 ?? match.pet2) : (match.pet1_id === activePet.id ? match.pet2 : match.pet1);
      return other ? { name: other.name, photo: other.photos[0] ?? null } : null;
    }
    if (match.listing_pet_name) return { name: match.listing_pet_name, photo: match.listing_photo ?? null };
    const otherUser = match.user1_id === myUserId ? match.user2 : match.user1;
    return otherUser ? { name: otherUser.display_name ?? otherUser.email, photo: otherUser.avatar_url } : null;
  };

  const TWO_MONTHS_AGO = Date.now() - 60 * 24 * 60 * 60 * 1000;
  // getMatches already orders by last_message_at desc (nulls last), so filtering into
  // categories below preserves "most recent message first" within each one.
  const newMatches = matches.filter((m) => m.context === 'match' && !m.last_message_at);
  const matchConversations = matches.filter((m) => m.context === 'match' && !!m.last_message_at);
  const adoptionMatches = matches.filter((m) => m.context === 'adoption');
  const lostPetMatches = matches.filter((m) => m.context === 'lost_pet');

  const openChat = (match: Match) => {
    const display = getDisplay(match);
    if (!display) return;
    navigation.navigate('Chat', {
      matchId: match.id,
      petName: display.name,
      petPhoto: display.photo ?? '',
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
    const display = getDisplay(item);
    if (!display) return null;
    const isOld = item.context === 'match' && item.created_at && new Date(item.created_at).getTime() < TWO_MONTHS_AGO;
    const { text: previewText, unreadCount } = getPreview(item);
    return (
      <View>
        <TouchableOpacity style={styles.convRow} onPress={() => openChat(item)} accessibilityLabel={display.name}>
          <PetAvatar uri={display.photo} name={display.name} size={56} />
          <View style={styles.convInfo}>
            <View style={styles.convTopRow}>
              <Text style={styles.convName}>{display.name}</Text>
              {item.last_message_at && (
                <Text style={styles.convTime}>{formatMessageTime(item.last_message_at)}</Text>
              )}
            </View>
            <Text style={[styles.convPreview, unreadCount > 0 && styles.convPreviewUnread]} numberOfLines={1}>
              {previewText}
            </Text>
          </View>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
            </View>
          )}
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
                const display = getDisplay(m);
                if (!display) return null;
                return (
                  <TouchableOpacity key={m.id} onPress={() => openChat(m)} accessibilityLabel={display.name}>
                    <PetAvatar uri={display.photo} name={display.name} size={64} showName />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}
        {matchConversations.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>{t('matches.matchSection')}</Text>
            {matchConversations.map((item) => (
              <View key={item.id}>{renderConversation({ item } as ListRenderItemInfo<Match>)}</View>
            ))}
          </View>
        )}
        {adoptionMatches.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>{t('matches.adoptionSection')}</Text>
            {adoptionMatches.map((item) => (
              <View key={item.id}>{renderConversation({ item } as ListRenderItemInfo<Match>)}</View>
            ))}
          </View>
        )}
        {lostPetMatches.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>{t('matches.lostPetSection')}</Text>
            {lostPetMatches.map((item) => (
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
  unreadBadge: { minWidth: 20, height: 20, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  unreadBadgeText: { fontSize: rs(11), fontWeight: '700', color: colors.white },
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
