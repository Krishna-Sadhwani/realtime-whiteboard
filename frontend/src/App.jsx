import React, { useEffect, useState, useCallback } from 'react';
import { useSignalR } from './hooks/useSignalR';
import { Canvas } from './components/Canvas';
import { RoomJoin } from './components/RoomJoin';
import { Header } from './components/Header';
import './App.css';

export default function App() {
  const signalR = useSignalR();
  const [hasJoinedRoom, setHasJoinedRoom] = useState(false);
  const [roomId, setRoomId] = useState('');
  const [userName, setUserName] = useState('');
  const [userCount, setUserCount] = useState(0);

  // Connect to SignalR on component mount
  useEffect(() => {
    signalR.connect();

    return () => {
      signalR.disconnect();
    };
  }, []);

  /**
   * Handle joining a room
   */
  const handleJoinRoom = useCallback(async (newRoomId, newUserName) => {
    try {
      // Invoke the JoinRoom method on the SignalR hub
      await signalR.invoke('JoinRoom', newRoomId, newUserName);
      
      setRoomId(newRoomId);
      setUserName(newUserName);
      setHasJoinedRoom(true);

      console.log(`Joined room: ${newRoomId} as ${newUserName}`);
    } catch (error) {
      console.error('Error joining room:', error);
      throw error;
    }
  }, [signalR]);

  /**
   * Handle drawing events
   */
  const handleDraw = useCallback((drawingData) => {
    if (!hasJoinedRoom) return;

    signalR.invoke('SendDrawing', roomId, drawingData).catch((error) => {
      console.error('Error sending drawing:', error);
    });
  }, [roomId, hasJoinedRoom, signalR]);

  /**
   * Handle clear canvas
   */
  const handleClearCanvas = useCallback(() => {
    if (!hasJoinedRoom) return;

    signalR.invoke('ClearCanvas', roomId).catch((error) => {
      console.error('Error clearing canvas:', error);
    });
  }, [roomId, hasJoinedRoom, signalR]);

  /**
   * Listen for UserJoined event
   */
  useEffect(() => {
    if (!signalR.isConnected) return;

    const handleUserJoined = (data) => {
      setUserCount(data.userCount || 0);
      console.log(`${data.userName} joined. Users in room: ${data.userCount}`);
    };

    signalR.on('UserJoined', handleUserJoined);

    return () => {
      signalR.off('UserJoined');
    };
  }, [signalR]);

  /**
   * Listen for UserLeft event
   */
  useEffect(() => {
    if (!signalR.isConnected) return;

    const handleUserLeft = (data) => {
      setUserCount(data.userCount || 0);
      console.log(`${data.userName} left. Users in room: ${data.userCount}`);
    };

    signalR.on('UserLeft', handleUserLeft);

    return () => {
      signalR.off('UserLeft');
    };
  }, [signalR]);

  return (
    <div className="app">
      {hasJoinedRoom && (
        <Header
          roomId={roomId}
          userName={userName}
          userCount={userCount}
          isConnected={signalR.isConnected}
          connectionId={signalR.connectionId}
        />
      )}

      {!hasJoinedRoom ? (
        <RoomJoin
          onJoinRoom={handleJoinRoom}
          isConnected={signalR.isConnected}
        />
      ) : (
        <Canvas
          onDraw={handleDraw}
          onClearCanvas={handleClearCanvas}
          signalR={signalR}
        />
      )}
    </div>
  );
}
