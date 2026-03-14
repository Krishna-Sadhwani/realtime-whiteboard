# Real-Time Collaborative Whiteboard

A real-time collaborative whiteboard application built with ASP.NET Core, SignalR, and React + Vite. Multiple users can draw on a shared canvas simultaneously with instant synchronization.

## Features

- 🎨 **Real-Time Drawing**: Draw on a shared canvas with instant synchronization across all connected users
- 👥 **Multi-User Support**: Multiple users can connect to the same whiteboard room
- 🎯 **Room-Based Collaboration**: Users join specific rooms identified by a room ID
- 🖌️ **Drawing Tools**:
  - Adjustable brush size (1-50px)
  - Color picker for selecting drawing colors
  - Eraser tool for removing drawings
  - Clear canvas button to reset the entire canvas
- 👤 **User Identification**: Display names for tracking who's in the room
- 📊 **Real-Time User Count**: See how many users are currently in the room

## Technology Stack

### Backend
- **.NET 8** - Latest .NET runtime
- **ASP.NET Core Web API** - Web framework
- **SignalR** - Real-time communication protocol

### Frontend
- **React 19** - UI framework
- **Vite** - Fast build tool and dev server
- **SignalR Client** - SignalR JavaScript client library
- **HTML5 Canvas** - Drawing surface

## Project Structure

```
realtime-whiteboard/
├── backend/
│   └── Whiteboard.API/
│       ├── Hubs/
│       │   └── DrawingHub.cs          # SignalR hub for real-time communication
│       ├── Models/
│       │   ├── DrawingData.cs         # Drawing event data model
│       │   └── UserInfo.cs            # User information model
│       ├── Program.cs                 # ASP.NET Core configuration
│       ├── Whiteboard.API.csproj      # Project file with dependencies
│       └── appsettings.json           # Configuration file
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Canvas.jsx             # Canvas drawing component
    │   │   ├── Header.jsx             # Header with status information
    │   │   └── RoomJoin.jsx           # Room join interface
    │   ├── hooks/
    │   │   └── useSignalR.js          # Custom hook for SignalR connection
    │   ├── styles/
    │   │   ├── Canvas.css             # Canvas and toolbar styling
    │   │   ├── Header.css             # Header styling
    │   │   └── RoomJoin.css           # Room join dialog styling
    │   ├── App.jsx                    # Main application component
    │   ├── main.jsx                   # Application entry point
    │   └── index.css                  # Global styles
    ├── vite.config.js                 # Vite configuration
    ├── package.json                   # Node dependencies
    └── index.html                     # HTML template
```

## Prerequisites

### Backend
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- Visual Studio Code or Visual Studio

### Frontend
- [Node.js](https://nodejs.org/) (v18 or later)
- npm or yarn

## Installation

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend/Whiteboard.API
   ```

2. Restore NuGet packages:
   ```bash
   dotnet restore
   ```

3. Build the project:
   ```bash
   dotnet build
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

### Start the Backend

From `/backend/Whiteboard.API`:

```bash
dotnet run
```

The backend will start on `http://localhost:5000` and `https://localhost:5001`

### Start the Frontend

From `/frontend`:

```bash
npm run dev
```

The frontend will start on `http://localhost:5173`

## Usage

1. Open your browser and navigate to `http://localhost:5173`
2. Enter a **Room ID** (e.g., "room1", "meeting", "brainstorm")
3. Enter your **User Name** (e.g., "John Doe")
4. Click **Join Room**
5. You can now draw on the canvas!

### Testing with Multiple Users

To test real-time synchronization with multiple users:

1. Open the application in a second browser tab/window
2. Enter the **same Room ID** but a different **User Name**
3. Click **Join Room**
4. Draw in either window and see the updates in real-time!

### Drawing Tools

- **Pen**: Select the pen tool and draw freely with your mouse
- **Eraser**: Switch to the eraser tool to remove parts of your drawing
- **Color Picker**: Change the drawing color by clicking the color input
- **Brush Size**: Adjust the brush size using the slider (1-50px)
- **Clear Canvas**: Clear the entire canvas for all users in the room

## API Endpoints

### SignalR Hub: `/hubs/drawing`

#### Client -> Server Methods

- `JoinRoom(roomId: string, userName: string)` - Join a room
- `SendDrawing(roomId: string, drawingData: DrawingData)` - Send drawing event
- `ClearCanvas(roomId: string)` - Clear canvas in a room

#### Server -> Client Events

- `UserJoined(data: { userName, connectionId, userCount })` - User joined room
- `UserLeft(data: { connectionId, userCount })` - User left room
- `DrawingReceived(drawingData: DrawingData)` - Drawing event from another user
- `CanvasCleared()` - Canvas was cleared by another user

### DrawingData Model

```javascript
{
  startX: number,      // Starting X coordinate
  startY: number,      // Starting Y coordinate
  endX: number,        // Ending X coordinate
  endY: number,        // Ending Y coordinate
  color: string,       // Hex color code (e.g., "#FF0000")
  brushSize: number,   // Brush size in pixels (1-50)
  isEraser: boolean    // Whether this is an eraser stroke
}
```

## Configuration

### Backend (appsettings.json)

The CORS policy is configured to allow connections from:
- `http://localhost:5173` (Vite dev server)
- `http://localhost:3000` (Alternative React dev server)
- HTTP and HTTPS variants

To add more origins in production, update the CORS policy in `Program.cs`

### Frontend (vite.config.js)

- Development server runs on port `5173`
- CORS is enabled by default in development

## Development

### Running Tests

Currently no automated tests are included. You can manually test by:
1. Opening multiple browser windows/tabs
2. Joining the same room with different users
3. Drawing and verifying synchronization

### Logging

The backend logs SignalR events to the console. You can see:
- User connections and disconnections
- Drawing events
- Canvas clear events

The frontend logs to the browser console for debugging.

## Troubleshooting

### Connection Issues

**Problem**: Frontend cannot connect to backend
- **Solution**: Ensure the backend is running on `http://localhost:5000`
- Check the browser's Network tab in Developer Tools
- Verify CORS is configured correctly

### Drawing Not Synchronizing

**Problem**: Changes in one window don't appear in others
- **Solution**: Verify both connections show "Connected" status
- Check that both sessions have the same Room ID
- Look at the browser console for SignalR errors

### Backend Won't Start

**Problem**: `dotnet run` fails with error
- **Solution**: Ensure .NET 8 SDK is installed: `dotnet --version`
- Delete `bin` and `obj` folders: `rm -r bin obj`
- Restore packages: `dotnet restore`

### Frontend Dependencies Issue

**Problem**: `npm install` fails or missing modules
- **Solution**: Clear npm cache: `npm cache clean --force`
- Delete `node_modules`: `rm -rf node_modules`
- Reinstall: `npm install`

## Future Enhancements

- 🗄️ **Database Integration**: Persist drawings and sessions with PostgreSQL/SQLite
- 🔐 **Authentication**: User accounts with JWT tokens
- 📍 **Cursor Tracking**: See where other users are pointing
- 📥 **Export**: Save whiteboard as PNG or PDF
- ♾️ **Infinite Canvas**: Zoom and pan support
- 📝 **Text & Shapes**: Add text and shape tools
- 📚 **History**: Undo/redo and drawing history replay
- 🎨 **UI Improvements**: Modern styling with Tailwind CSS

## Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit changes (`git commit -m 'Add amazing feature'`)
3. Push to branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

## License

This project is open source and available under the MIT License.

## Support

For issues or questions:
1. Check the Troubleshooting section
2. Review the browser console for errors
3. Check the backend console logs
4. Create an issue in the repository

---

**Built with ❤️ for real-time collaboration**
