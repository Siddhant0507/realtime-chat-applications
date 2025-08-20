import type { Middleware } from '@reduxjs/toolkit';
import { io, Socket } from 'socket.io-client';
import { setConnectionStatus, addMessage, setOnlineUsers, sendMessage } from './chatSlice';

let socket: Socket | null = null;

const websocketMiddleware: Middleware = (store) => (next) => (action: any) => {
  const result = next(action);

  // Initialize socket connection
  if (action.type === 'chat/setCurrentUser' && !socket) {
    const user = action.payload;
    
    // Connect to WebSocket server
    socket = io('http://localhost:3001', {
      auth: {
        userId: user.id,
        userName: user.name,
      },
    });

    // Socket event listeners
    socket.on('connect', () => {
      store.dispatch(setConnectionStatus({ isConnected: true }));
      console.log('Connected to WebSocket server');
      
      // Authenticate user after connection
      socket?.emit('authenticate', {
        userId: user.id,
        userName: user.name,
      });
    });

    socket.on('disconnect', () => {
      store.dispatch(setConnectionStatus({ isConnected: false }));
      console.log('Disconnected from WebSocket server');
    });

    socket.on('connect_error', (error) => {
      store.dispatch(setConnectionStatus({ 
        isConnected: false, 
        error: error.message 
      }));
      console.error('WebSocket connection error:', error);
    });

    socket.on('message', (data: { roomId: string; message: any }) => {
      // Add incoming message from WebSocket
      store.dispatch(addMessage(data));
    });

    socket.on('onlineUsers', (users: any[]) => {
      store.dispatch(setOnlineUsers(users));
    });

    socket.on('userJoined', (user: any) => {
      console.log('User joined:', user);
      // Update online users list
      const currentState = store.getState();
      const currentOnlineUsers = currentState.chat.onlineUsers;
      const userExists = currentOnlineUsers.find((u: any) => u.id === user.id);
      if (!userExists) {
        store.dispatch(setOnlineUsers([...currentOnlineUsers, user]));
      }
    });

    socket.on('userLeft', (user: any) => {
      console.log('User left:', user);
      // Remove user from online users list
      const currentState = store.getState();
      const currentOnlineUsers = currentState.chat.onlineUsers;
      const updatedUsers = currentOnlineUsers.filter((u: any) => u.id !== user.id);
      store.dispatch(setOnlineUsers(updatedUsers));
    });

    socket.on('roomMessages', (data: { roomId: string; messages: any[] }) => {
      // Handle room messages when joining a room
      console.log(`Received ${data.messages.length} messages for room ${data.roomId}`);
    });
  }

  // Handle sending messages
  if (action.type === 'chat/sendMessage' && socket) {
    const { roomId, content } = action.payload;
    const state = store.getState();
    const currentUser = state.chat.currentUser;
    
    // Create message object to send to server
    const message = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      content,
      sender: currentUser,
      timestamp: new Date().toISOString(),
      isRead: false,
    };
    
    socket.emit('sendMessage', { roomId, message });
  }

  // Handle joining chat rooms
  if (action.type === 'chat/setActiveChatRoom' && socket && action.payload) {
    const roomId = action.payload.id;
    socket.emit('joinRoom', { roomId });
  }

  // Handle leaving chat rooms
  if (action.type === 'chat/setActiveChatRoom' && socket && !action.payload) {
    const state = store.getState();
    if (state.chat.activeChatRoom) {
      socket.emit('leaveRoom', { roomId: state.chat.activeChatRoom.id });
    }
  }

  return result;
};

export default websocketMiddleware;
