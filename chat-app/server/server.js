import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Vite dev server
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Store connected users and their rooms
const connectedUsers = new Map();
const chatRooms = new Map();

// Generate unique message ID
const generateMessageId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Initialize some sample chat rooms
const initializeSampleRooms = () => {
  const sampleRooms = [
    {
      id: '1',
      name: 'General Chat',
      participants: [],
      messages: []
    },
    {
      id: '2', 
      name: 'Project Team',
      participants: [],
      messages: []
    },
    {
      id: '3',
      name: 'Random',
      participants: [],
      messages: []
    }
  ];

  sampleRooms.forEach(room => {
    chatRooms.set(room.id, room);
  });
};

initializeSampleRooms();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Handle user authentication
  socket.on('authenticate', (userData) => {
    const { userId, userName } = userData;
    
    // Store user information
    connectedUsers.set(socket.id, {
      id: userId,
      name: userName,
      socketId: socket.id,
      rooms: new Set()
    });

    // Send current online users to the new user
    const onlineUsers = Array.from(connectedUsers.values()).map(user => ({
      id: user.id,
      name: user.name,
      isOnline: true
    }));
    
    socket.emit('onlineUsers', onlineUsers);
    
    // Notify other users about the new user
    socket.broadcast.emit('userJoined', {
      id: userId,
      name: userName,
      isOnline: true
    });

    console.log(`User ${userName} (${userId}) connected`);
  });

  // Handle joining chat rooms
  socket.on('joinRoom', ({ roomId }) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;

    socket.join(roomId);
    user.rooms.add(roomId);

    const room = chatRooms.get(roomId);
    if (room) {
      // Add user to room participants if not already there
      const existingParticipant = room.participants.find(p => p.id === user.id);
      if (!existingParticipant) {
        room.participants.push({
          id: user.id,
          name: user.name,
          isOnline: true
        });
      }

      // Send room messages to the user
      socket.emit('roomMessages', {
        roomId,
        messages: room.messages
      });
    }

    console.log(`User ${user.name} joined room ${roomId}`);
  });

  // Handle leaving chat rooms
  socket.on('leaveRoom', ({ roomId }) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;

    socket.leave(roomId);
    user.rooms.delete(roomId);

    console.log(`User ${user.name} left room ${roomId}`);
  });

  // Handle sending messages
  socket.on('sendMessage', ({ roomId, message }) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;

    const room = chatRooms.get(roomId);
    if (!room) return;

    // Add message to room with ISO string timestamp and unique ID
    const newMessage = {
      ...message,
      id: generateMessageId(),
      timestamp: new Date().toISOString(),
      sender: {
        id: user.id,
        name: user.name,
        isOnline: true
      }
    };

    room.messages.push(newMessage);

    // Broadcast message to all users in the room
    io.to(roomId).emit('message', {
      roomId,
      message: newMessage
    });

    console.log(`Message sent in room ${roomId} by ${user.name}: ${message.content}`);
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const user = connectedUsers.get(socket.id);
    if (user) {
      // Remove user from all rooms
      user.rooms.forEach(roomId => {
        const room = chatRooms.get(roomId);
        if (room) {
          room.participants = room.participants.filter(p => p.id !== user.id);
        }
      });

      // Remove user from connected users
      connectedUsers.delete(socket.id);

      // Notify other users about the disconnection
      socket.broadcast.emit('userLeft', {
        id: user.id,
        name: user.name,
        isOnline: false
      });

      // Update online users list
      const onlineUsers = Array.from(connectedUsers.values()).map(u => ({
        id: u.id,
        name: u.name,
        isOnline: true
      }));
      
      io.emit('onlineUsers', onlineUsers);

      console.log(`User ${user.name} disconnected`);
    }
  });
});

// API endpoints
app.get('/api/rooms', (req, res) => {
  const rooms = Array.from(chatRooms.values()).map(room => ({
    id: room.id,
    name: room.name,
    participants: room.participants,
    messageCount: room.messages.length
  }));
  res.json(rooms);
});

app.get('/api/rooms/:roomId/messages', (req, res) => {
  const room = chatRooms.get(req.params.roomId);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  res.json(room.messages);
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`WebSocket server ready for connections`);
});
