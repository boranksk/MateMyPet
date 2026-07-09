import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Image as ImageIcon, Calendar, Send } from 'lucide-react-native';
import { RootStackParamList } from '../../types/app';
import { Message } from '../../types/database';
import { sendMessage } from '../../api/messages';
import { updateMeetupStatus } from '../../api/messages';
import { uploadChatImage } from '../../api/storage';
import { MessageBubble } from '../../components/chat/MessageBubble';
import { TypingIndicator } from '../../components/chat/TypingIndicator';
import { PressableScale } from '../../components/common/PressableScale';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { radius } from '../../theme/spacing';
import { useMessages } from '../../hooks/useMessages';
import { useAuthStore } from '../../store/authStore';
import { isSameDay, formatMessageDate } from '../../utils/date';
import { pickImage } from '../../utils/image';

type ChatRouteProp = RouteProp<RootStackParamList, 'Chat'>;

export const ChatScreen: React.FC = () => {
  const { t } = useTranslation();
  const route = useRoute<ChatRouteProp>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { matchId } = route.params;
  const { supabaseUser } = useAuthStore();
  const { messages } = useMessages(matchId);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList<Message>>(null);

  const handleSend = useCallback(async () => {
    if (!text.trim() || !supabaseUser) return;
    const msg = text.trim();
    setText('');
    setSending(true);
    try {
      await sendMessage(matchId, supabaseUser.id, msg, 'text');
    } finally {
      setSending(false);
    }
  }, [text, matchId, supabaseUser]);

  const handleImagePick = useCallback(async () => {
    if (!supabaseUser) return;
    const uri = await pickImage();
    if (!uri) return;
    setSending(true);
    try {
      const url = await uploadChatImage(matchId, uri);
      await sendMessage(matchId, supabaseUser.id, '', 'image', url);
    } finally {
      setSending(false);
    }
  }, [matchId, supabaseUser]);

  const handleMeetupAction = useCallback(async (meetupId: string, action: 'accepted' | 'declined') => {
    await updateMeetupStatus(meetupId, action);
  }, []);

  const renderItem = ({ item, index }: ListRenderItemInfo<Message>) => {
    const isMine = item.sender_id === supabaseUser?.id;
    const showDate = index === 0 || !isSameDay(messages[index - 1].created_at, item.created_at);
    return (
      <>
        {showDate && (
          <Text style={styles.dateSeparator}>{formatMessageDate(item.created_at, t)}</Text>
        )}
        <MessageBubble message={item} isMine={isMine} onMeetupAction={handleMeetupAction} />
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.kav} keyboardVerticalOffset={90}>
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.inputRow}>
          <TouchableOpacity style={styles.iconBtn} onPress={handleImagePick} accessibilityLabel={t('chat.sendImage')}>
            <ImageIcon size={22} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('MeetupProposal', { matchId })} accessibilityLabel={t('chat.scheduleMeetup')}>
            <Calendar size={22} color={colors.textSecondary} />
          </TouchableOpacity>
          <TextInput
            style={styles.textInput}
            value={text}
            onChangeText={setText}
            placeholder={t('chat.messagePlaceholder')}
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={1000}
            accessibilityLabel={t('chat.messagePlaceholder')}
          />
          <PressableScale
            style={[styles.sendBtn, (!text.trim() || sending) && styles.sendBtnDisabled]}
            pressedScale={0.88}
            onPress={handleSend}
            disabled={!text.trim() || sending}
            accessibilityLabel={t('chat.send')}
            accessibilityRole="button"
            accessibilityState={{ disabled: !text.trim() || sending }}
          >
            <Send size={20} color={colors.white} />
          </PressableScale>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  kav: { flex: 1 },
  messageList: { paddingVertical: 12, paddingBottom: 8 },
  dateSeparator: {
    textAlign: 'center',
    fontSize: rs(12),
    color: colors.textMuted,
    marginVertical: 12,
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
    gap: 6,
  },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  textInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: colors.inputBg,
    borderRadius: radius.full,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: rs(15),
    color: colors.textPrimary,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: colors.border },
});
