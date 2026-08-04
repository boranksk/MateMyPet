import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Check, CheckCheck } from 'lucide-react-native';
import { Message } from '../../types/database';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';
import { formatMessageTime } from '../../utils/date';
import { MeetupCard } from './MeetupCard';

interface MessageBubbleProps {
  message: Message;
  isMine: boolean;
  onMeetupAction?: (meetupId: string, action: 'accepted' | 'declined') => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isMine, onMeetupAction }) => {
  if (message.message_type === 'meetup' && message.meetup_data) {
    return (
      <MeetupCard
        meetupData={message.meetup_data}
        isMine={isMine}
        onAction={onMeetupAction}
      />
    );
  }

  return (
    <View style={[styles.row, isMine ? styles.rowMine : styles.rowOther]}>
      <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
        {message.message_type === 'image' && message.image_url ? (
          <Image source={{ uri: message.image_url }} style={styles.image} contentFit="cover" />
        ) : (
          <Text style={[styles.text, isMine ? styles.textMine : styles.textOther]}>
            {message.content}
          </Text>
        )}
        <View style={styles.meta}>
          <Text style={[styles.time, isMine ? styles.timeMine : styles.timeOther]}>
            {formatMessageTime(message.created_at)}
          </Text>
          {isMine && (
            message.is_read ? (
              <CheckCheck size={12} color={colors.readTick} />
            ) : message.delivered_at ? (
              <CheckCheck size={12} color="rgba(255,255,255,0.7)" />
            ) : (
              <Check size={12} color="rgba(255,255,255,0.6)" />
            )
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { marginVertical: 2, paddingHorizontal: 12, flexDirection: 'row' },
  rowMine: { justifyContent: 'flex-end' },
  rowOther: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
  },
  bubbleMine: {
    backgroundColor: colors.senderBubble,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: colors.receiverBubble,
    borderBottomLeftRadius: 4,
  },
  text: { fontSize: rs(15), lineHeight: rs(22) },
  textMine: { color: colors.white },
  textOther: { color: colors.textPrimary },
  image: { width: 200, height: 200, borderRadius: 12 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2, justifyContent: 'flex-end' },
  time: { fontSize: rs(10) },
  timeMine: { color: 'rgba(255,255,255,0.7)' },
  timeOther: { color: colors.textMuted },
});
