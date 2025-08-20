import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { 
  setCurrentUser, 
  setChatRooms, 
  setActiveChatRoom, 
  sendMessage, 
  setOnlineUsers,
  markMessageRead,
  clearUnreadCount
} from '../store/chatSlice';
import { Sidebar } from './Sidebar';
import { ChatWindow } from './ChatWindow';
import type { ChatRoom, Message, User } from '../types/chat';

// Generate unique message ID
const generateMessageId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export function ChatApp() {
  const dispatch = useAppDispatch();
  const { currentUser, chatRooms, activeChatRoom, isConnected, connectionError } = useAppSelector(state => state.chat);

  // Initialize with sample data
  useEffect(() => {
    const sampleUsers: User[] = [
      { id: '1', name: 'You', isOnline: true },
      { id: '2', name: 'Alice Johnson', isOnline: true },
      { id: '3', name: 'Bob Smith', isOnline: true },
      { id: '4', name: 'Carol Davis', isOnline: false },
      { id: '5', name: 'David Wilson', isOnline: true },
    ];

    const sampleChatRooms: ChatRoom[] = [
      {
        id: '1',
        name: 'General Chat',
        participants: sampleUsers,
        messages: [
          {
            id: generateMessageId(),
            content: 'Hey everyone! How is your day going?',
            sender: sampleUsers[1],
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            isRead: true,
          },
          {
            id: generateMessageId(),
            content: 'Pretty good! Just working on some projects.',
            sender: sampleUsers[2],
            timestamp: new Date(Date.now() - 1800000).toISOString(),
            isRead: true,
          },
          {
            id: generateMessageId(),
            content: 'Same here! What are you working on?',
            sender: sampleUsers[0],
            timestamp: new Date(Date.now() - 900000).toISOString(),
            isRead: true,
          },
        ],
        lastMessage: {
          id: generateMessageId(),
          content: 'Same here! What are you working on?',
          sender: sampleUsers[0],
          timestamp: new Date(Date.now() - 900000).toISOString(),
          isRead: true,
        },
        unreadCount: 0,
      },
      {
        id: '2',
        name: 'Project Team',
        participants: [sampleUsers[0], sampleUsers[1], sampleUsers[4]],
        messages: [
          {
            id: generateMessageId(),
            content: 'Has anyone reviewed the latest PR?',
            sender: sampleUsers[1],
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            isRead: false,
          },
          {
            id: generateMessageId(),
            content: 'I\'ll take a look at it this afternoon.',
            sender: sampleUsers[4],
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            isRead: false,
          },
        ],
        lastMessage: {
          id: generateMessageId(),
          content: 'I\'ll take a look at it this afternoon.',
          sender: sampleUsers[4],
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          isRead: false,
        },
        unreadCount: 2,
      },
      {
        id: '3',
        name: 'Random',
        participants: [sampleUsers[0], sampleUsers[2], sampleUsers[3]],
        messages: [],
        unreadCount: 0,
      },
    ];

    dispatch(setCurrentUser(sampleUsers[0]));
    dispatch(setChatRooms(sampleChatRooms));
    dispatch(setOnlineUsers(sampleUsers.filter(user => user.isOnline)));
  }, [dispatch]);

  const handleChatRoomSelect = (room: ChatRoom) => {
    dispatch(setActiveChatRoom(room));
    
    // Mark messages as read when selecting a chat room
    room.messages.forEach(message => {
      if (!message.isRead && message.sender.id !== currentUser.id) {
        dispatch(markMessageRead({ roomId: room.id, messageId: message.id }));
      }
    });
    
    // Clear unread count for the selected room
    dispatch(clearUnreadCount(room.id));
  };

  const handleSendMessage = (content: string) => {
    if (!activeChatRoom) return;

    // Send message through WebSocket middleware
    // The middleware will handle sending to server and the server will broadcast back
    dispatch(sendMessage({ roomId: activeChatRoom.id, content }));
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {connectionError && (
        <div className="fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-md z-50">
          Connection Error: {connectionError}
        </div>
      )}
      {!isConnected && !connectionError && (
        <div className="fixed top-4 right-4 bg-yellow-500 text-white px-4 py-2 rounded-md z-50">
          Connecting to server...
        </div>
      )}
      <Sidebar onChatRoomSelect={handleChatRoomSelect} />
      <ChatWindow onSendMessage={handleSendMessage} />
    </div>
  );
}
