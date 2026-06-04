import { create } from 'zustand';
import { Match, Message } from '../types/database';

interface MatchState {
  matches: Match[];
  activeMatchId: string | null;
  messages: Record<string, Message[]>;
  setMatches: (matches: Match[]) => void;
  addMatch: (match: Match) => void;
  setActiveMatch: (matchId: string | null) => void;
  setMessages: (matchId: string, messages: Message[]) => void;
  addMessage: (matchId: string, message: Message) => void;
  updateMessageRead: (matchId: string, messageId: string) => void;
}

export const useMatchStore = create<MatchState>((set) => ({
  matches: [],
  activeMatchId: null,
  messages: {},
  setMatches: (matches) => set({ matches }),
  addMatch: (match) =>
    set((state) => ({ matches: [match, ...state.matches] })),
  setActiveMatch: (activeMatchId) => set({ activeMatchId }),
  setMessages: (matchId, messages) =>
    set((state) => ({ messages: { ...state.messages, [matchId]: messages } })),
  addMessage: (matchId, message) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [matchId]: [...(state.messages[matchId] ?? []), message],
      },
    })),
  updateMessageRead: (matchId, messageId) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [matchId]: (state.messages[matchId] ?? []).map((m) =>
          m.id === messageId ? { ...m, is_read: true } : m
        ),
      },
    })),
}));
