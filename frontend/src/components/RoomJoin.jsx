import React, { useState } from 'react';
import '../styles/RoomJoin.css';

/**
 * Component for joining a whiteboard room
 */
export const RoomJoin = ({ onJoinRoom, isConnected }) => {
  const [roomId, setRoomId] = useState('');
  const [userName, setUserName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleJoin = async (e) => {
    e.preventDefault();

    if (!roomId.trim() || !userName.trim()) {
      alert('Please enter both room ID and user name');
      return;
    }

    setIsLoading(true);
    try {
      await onJoinRoom(roomId.trim(), userName.trim());
    } catch (error) {
      console.error('Error joining room:', error);
      alert('Failed to join room. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="room-join-overlay">
      <div className="room-join-container">
        <h1>🎨 Whiteboard</h1>
        <p>Real-Time Collaborative Drawing</p>

        <form onSubmit={handleJoin} className="room-join-form">
          <div className="form-group">
            <label htmlFor="roomId">Room ID</label>
            <input
              id="roomId"
              type="text"
              placeholder="e.g., room123"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              disabled={isLoading || !isConnected}
              maxLength="50"
            />
            <small>All users with the same Room ID will see the same canvas</small>
          </div>

          <div className="form-group">
            <label htmlFor="userName">Your Name</label>
            <input
              id="userName"
              type="text"
              placeholder="e.g., John Doe"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              disabled={isLoading || !isConnected}
              maxLength="30"
            />
          </div>

          <button
            type="submit"
            className="join-button"
            disabled={isLoading || !isConnected || !roomId.trim() || !userName.trim()}
          >
            {isLoading ? 'Joining...' : 'Join Room'}
          </button>

          {!isConnected && (
            <div className="connection-status">
              <span className="status-indicator offline"></span>
              Connecting to server...
            </div>
          )}
        </form>

        <div className="info-section">
          <h3>How it works:</h3>
          <ul>
            <li>Enter a Room ID to create or join a room</li>
            <li>Open the same room in another tab to test with multiple users</li>
            <li>Draw on the canvas and see updates in real-time</li>
            <li>Use the toolbar to change colors and brush sizes</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
