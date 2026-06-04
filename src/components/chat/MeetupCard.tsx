import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Calendar, MapPin } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { MeetupData } from '../../types/database';
import { colors } from '../../theme/colors';
import { rs } from '../../hooks/useResponsive';

interface MeetupCardProps {
  meetupData: MeetupData;
  isMine: boolean;
  onAction?: (meetupId: string, action: 'accepted' | 'declined') => void;
}

export const MeetupCard: React.FC<MeetupCardProps> = ({ meetupData, isMine, onAction }) => {
  const { t } = useTranslation();
  const date = new Date(meetupData.scheduled_at).toLocaleString('tr-TR', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('chat.meetupProposal')}</Text>
      <View style={styles.row}>
        <Calendar size={16} color={colors.primary} />
        <Text style={styles.detail}>{date}</Text>
      </View>
      <View style={styles.row}>
        <MapPin size={16} color={colors.primary} />
        <Text style={styles.detail}>{meetupData.location_text}</Text>
      </View>
      {!isMine && onAction && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.acceptBtn]}
            onPress={() => onAction(meetupData.meetup_id, 'accepted')}
            accessibilityLabel={t('chat.acceptMeetup')}
          >
            <Text style={styles.acceptText}>{t('chat.acceptMeetup')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.declineBtn]}
            onPress={() => onAction(meetupData.meetup_id, 'declined')}
            accessibilityLabel={t('chat.declineMeetup')}
          >
            <Text style={styles.declineText}>{t('chat.declineMeetup')}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 12,
    marginVertical: 6,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: 300,
    alignSelf: 'center',
  },
  title: { fontSize: rs(15), fontWeight: '700', color: colors.textPrimary, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  detail: { fontSize: rs(14), color: colors.textSecondary, flex: 1 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  actionBtn: { flex: 1, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  acceptBtn: { backgroundColor: colors.success },
  declineBtn: { backgroundColor: colors.inputBg },
  acceptText: { color: colors.white, fontWeight: '600', fontSize: rs(14) },
  declineText: { color: colors.textSecondary, fontWeight: '600', fontSize: rs(14) },
});
