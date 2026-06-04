import { useCallback, useEffect } from 'react';
import { getMessages, subscribeToMessages, markMessagesRead } from '../api/messages';
import { useMatchStore } from '../store/matchStore';
import { useAuthStore } from '../store/authStore';

export const useMessages = (matchId: string) => {
  const { messages, setMessages, addMessage } = useMatchStore();
  const { supabaseUser } = useAuthStore();

  const loadMessages = useCallback(async () => {
    const data = await getMessages(matchId);
    setMessages(matchId, data);
    if (supabaseUser) {
      await markMessagesRead(matchId, supabaseUser.id);
    }
  }, [matchId, supabaseUser]);

  useEffect(() => {
    loadMessages();
    const channel = subscribeToMessages(matchId, (msg) => addMessage(matchId, msg));
    return () => {
      channel.unsubscribe();
    };
  }, [matchId]);

  return {
    messages: messages[matchId] ?? [],
    loadMessages,
  };
};
