import React from 'react';
import '../styles/Header.css';

/**
 * Header component showing room info and connection status
 */
export const Header = ({ roomId, userName, userCount, isConnected, connectionId }) => {
  return (
    <header className="header">
      <div className="header-left">
        <h1 className="title">🎨 Whiteboard</h1>
        {roomId && (
          <div className="room-info">
            <span className="label">Room:</span>
            <span className="value">{roomId}</span>
          </div>
        )}
      </div>

      <div className="header-center">
        {userName && (
          <div className="user-info">
            <span className="label">User:</span>
            <span className="value">{userName}</span>
          </div>
        )}
      </div>

      <div className="header-right">
        {userCount !== undefined && (
          <div className="users-info">
            <span className="label">Users:</span>
            <span className="value">{userCount}</span>
          </div>
        )}
        
        <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
          <span className={`status-indicator ${isConnected ? 'online' : 'offline'}`}></span>
          <span className="status-text">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>
    </header>
  );
};
