import React, { useEffect, useState } from 'react';
import { FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../types/app';
import { Pet, Message } from '../../types/database';
import { getPetById } from '../../api/pets';
import { MessageBubble } from '../../components/chat/MessageBubble';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { colors } from '../../theme/colors';

type ModerationStatusRouteProp = RouteProp<RootStackParamList, 'ModerationStatus'>;

const buildSystemMessages = (pet: Pet, t: (key: string, opts?: Record<string, unknown>) => string): Message[] => {
  const messages: Message[] = [
    {
      id: 'submitted',
      match_id: 'system',
      sender_id: 'system',
      content: t('moderation.chatSubmitted', { name: pet.name }),
      image_url: null,
      message_type: 'text',
      meetup_data: null,
      is_read: true,
      delivered_at: null,
      created_at: pet.created_at,
    },
  ];

  if (pet.moderation_status === 'approved' && pet.reviewed_at) {
    messages.push({
      id: 'approved',
      match_id: 'system',
      sender_id: 'system',
      content: t('moderation.chatApproved', { name: pet.name }),
      image_url: null,
      message_type: 'text',
      meetup_data: null,
      is_read: true,
      delivered_at: null,
      created_at: pet.reviewed_at,
    });
  }

  if (pet.moderation_status === 'rejected' && pet.reviewed_at) {
    messages.push({
      id: 'rejected',
      match_id: 'system',
      sender_id: 'system',
      content: t('moderation.chatRejected', { name: pet.name, reason: pet.rejection_reason ?? t('moderation.noReason') }),
      image_url: null,
      message_type: 'text',
      meetup_data: null,
      is_read: true,
      delivered_at: null,
      created_at: pet.reviewed_at,
    });
  }

  return messages;
};

export const ModerationStatusScreen: React.FC = () => {
  const { t } = useTranslation();
  const route = useRoute<ModerationStatusRouteProp>();
  const { petId } = route.params;
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPetById(petId).then((p) => {
      setPet(p);
      setLoading(false);
    });
  }, [petId]);

  if (loading) return <LoadingSpinner fullscreen />;
  if (!pet) return null;

  const messages = buildSystemMessages(pet, t);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom']}>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MessageBubble message={item} isMine={false} />}
        contentContainerStyle={{ paddingVertical: 12 }}
      />
    </SafeAreaView>
  );
};
