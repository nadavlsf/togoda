import { create } from 'zustand';

interface ChatStore {
  activeRoomId: string | null;
  typingUsers: Record<string, string[]>;
  setActiveRoom: (roomId: string | null) => void;
  setTypingUsers: (roomId: string, userIds: string[]) => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  activeRoomId: null,
  typingUsers: {},
  setActiveRoom: (roomId) => set({ activeRoomId: roomId }),
  setTypingUsers: (roomId, userIds) =>
    set((s) => ({
      typingUsers: { ...s.typingUsers, [roomId]: userIds },
    })),
}));
