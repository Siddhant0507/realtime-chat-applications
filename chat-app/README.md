# Real-Time Chat Application

A modern real-time chat application built with React, TypeScript, Vite, Redux Toolkit, and Socket.io for real-time communication.

## Features

- Real-time messaging using WebSocket.io
- Redux Toolkit for state management
- Modern UI with Tailwind CSS
- TypeScript for type safety
- User presence indicators
- Unread message counts
- Responsive design

## Project Structure

```
chat-app/
├── src/
│   ├── components/          # React components
│   ├── store/              # Redux store and slices
│   ├── types/              # TypeScript type definitions
│   └── ...
├── server/                 # WebSocket server
│   ├── server.js           # Express + Socket.io server
│   └── package.json        # Server dependencies
└── ...
```

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Installation

1. **Install client dependencies:**
   ```bash
   cd chat-app
   npm install
   ```

2. **Install server dependencies:**
   ```bash
   cd server
   npm install
   ```

## Running the Application

### 1. Start the WebSocket Server

In the `server` directory:
```bash
npm run dev
```

The server will start on `http://localhost:3001`

### 2. Start the React Client

In the main `chat-app` directory:
```bash
npm run dev
```

The client will start on `http://localhost:5173`

## Usage

1. Open the application in your browser at `http://localhost:5173`
2. The app will automatically connect to the WebSocket server
3. Select a chat room from the sidebar to start messaging
4. Messages are sent and received in real-time
5. Online users are displayed in the sidebar

## Technology Stack

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Redux Toolkit** - State management
- **Socket.io Client** - WebSocket communication
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **Socket.io** - WebSocket server
- **CORS** - Cross-origin resource sharing

## Development

### Adding New Features

1. **State Management**: Add new actions and reducers in `src/store/chatSlice.ts`
2. **WebSocket Events**: Handle new events in `src/store/websocketMiddleware.ts`
3. **UI Components**: Create new components in `src/components/`
4. **Types**: Add new TypeScript interfaces in `src/types/chat.ts`

### Server Customization

- Modify `server/server.js` to add new WebSocket events
- Add new API endpoints for additional functionality
- Implement authentication and user management

## Troubleshooting

### Connection Issues
- Ensure the server is running on port 3001
- Check that CORS is properly configured
- Verify the WebSocket URL in the middleware

### Build Issues
- Clear node_modules and reinstall dependencies
- Check TypeScript configuration
- Ensure all dependencies are properly installed

## License

MIT
