import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { ChatState, ChatRoom, Message, User } from '../types/chat';

const initialState: ChatState = {
  currentUser: {
    id: '1',
    name: 'You',
    isOnline: true,
  },
  chatRooms: [],
  activeChatRoom: null,
  onlineUsers: [],
  isConnected: false,
  connectionError: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setCurrentUser: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;
    },
    setChatRooms: (state, action: PayloadAction<ChatRoom[]>) => {
      state.chatRooms = action.payload;
    },
    setActiveChatRoom: (state, action: PayloadAction<ChatRoom | null>) => {
      state.activeChatRoom = action.payload;
    },
    addMessage: (state, action: PayloadAction<{ roomId: string; message: Message }>) => {
      const { roomId, message } = action.payload;
      const room = state.chatRooms.find(r => r.id === roomId);
      if (room) {
        // Check if message already exists to prevent duplicates
        const messageExists = room.messages.some(m => m.id === message.id);
        if (!messageExists) {
          room.messages.push(message);
          room.lastMessage = message;
          room.unreadCount += 1;
        }
      }
    },
    sendMessage: (state, action: PayloadAction<{ roomId: string; content: string }>) => {
      // This action is handled by middleware to send to WebSocket server
      // The actual message will be added via addMessage when received from server
    },
    setOnlineUsers: (state, action: PayloadAction<User[]>) => {
      state.onlineUsers = action.payload;
    },
    markMessageRead: (state, action: PayloadAction<{ roomId: string; messageId: string }>) => {
      const { roomId, messageId } = action.payload;
      const room = state.chatRooms.find(r => r.id === roomId);
      if (room) {
        const message = room.messages.find(m => m.id === messageId);
        if (message) {
          message.isRead = true;
        }
        room.unreadCount = Math.max(0, room.unreadCount - 1);
      }
    },
    setConnectionStatus: (state, action: PayloadAction<{ isConnected: boolean; error?: string }>) => {
      state.isConnected = action.payload.isConnected;
      state.connectionError = action.payload.error || null;
    },
    clearUnreadCount: (state, action: PayloadAction<string>) => {
      const room = state.chatRooms.find(r => r.id === action.payload);
      if (room) {
        room.unreadCount = 0;
      }
    },
  },
});

export const {
  setCurrentUser,
  setChatRooms,
  setActiveChatRoom,
  addMessage,
  sendMessage,
  setOnlineUsers,
  markMessageRead,
  setConnectionStatus,
  clearUnreadCount,
} = chatSlice.actions;

export default chatSlice.reducer;
