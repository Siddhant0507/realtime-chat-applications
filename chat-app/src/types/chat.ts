export interface User {
  id: string;
  name: string;
  avatar?: string;
  isOnline: boolean;
}

export interface Message {
  id: string;
  content: string;
  sender: User;
  timestamp: string; // ISO string format for Redux serialization
  isRead: boolean;
}

export interface ChatRoom {
  id: string;
  name: string;
  participants: User[];
  messages: Message[];
  lastMessage?: Message;
  unreadCount: number;
}

export interface ChatState {
  currentUser: User;
  chatRooms: ChatRoom[];
  activeChatRoom: ChatRoom | null;
  onlineUsers: User[];
  isConnected: boolean;
  connectionError: string | null;
}
