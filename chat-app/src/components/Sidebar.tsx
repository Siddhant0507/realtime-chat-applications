import { useAppSelector } from '../store/hooks';
import type { ChatRoom } from '../types/chat';
import { MessageCircle, Users, Search, MoreVertical } from 'lucide-react';

interface SidebarProps {
  onChatRoomSelect: (room: ChatRoom) => void;
}

export function Sidebar({ onChatRoomSelect }: SidebarProps) {
  const { chatRooms, activeChatRoom, onlineUsers } = useAppSelector(state => state.chat);

  const formatLastMessage = (message?: string) => {
    if (!message) return 'No messages yet';
    return message.length > 30 ? `${message.substring(0, 30)}...` : message;
  };

  const formatTime = (timestamp?: string) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800">Chat App</h1>
          <div className="flex items-center space-x-2">
            <button className="p-2 hover:bg-gray-100 rounded-full">
              <Search className="w-5 h-5 text-gray-600" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full">
              <MoreVertical className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Chat Rooms */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <h2 className="text-sm font-semibold text-gray-600 mb-3 flex items-center">
            <MessageCircle className="w-4 h-4 mr-2" />
            Conversations
          </h2>
          
          {chatRooms.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No conversations yet</p>
              <p className="text-sm text-gray-400">Start a new chat to begin messaging</p>
            </div>
          ) : (
            <div className="space-y-2">
              {chatRooms.map((room) => (
                <div
                  key={room.id}
                  onClick={() => onChatRoomSelect(room)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${
                    activeChatRoom?.id === room.id
                      ? 'bg-blue-50 border border-blue-200'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {room.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium text-gray-900 truncate">
                            {room.name}
                          </h3>
                          {room.unreadCount > 0 && (
                            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                              {room.unreadCount}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 truncate">
                          {formatLastMessage(room.lastMessage?.content)}
                        </p>
                      </div>
                    </div>
                    <div className="text-xs text-gray-400">
                      {formatTime(room.lastMessage?.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Online Users */}
      <div className="border-t border-gray-200">
        <div className="p-4">
          <h2 className="text-sm font-semibold text-gray-600 mb-3 flex items-center">
            <Users className="w-4 h-4 mr-2" />
            Online ({onlineUsers.length})
          </h2>
          <div className="space-y-2">
            {onlineUsers.map((user) => (
              <div key={user.id} className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-xs">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                </div>
                <span className="text-sm text-gray-700">{user.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
