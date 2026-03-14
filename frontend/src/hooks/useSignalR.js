import { useEffect, useState, useRef, useCallback } from 'react';
import * as signalR from '@microsoft/signalr';

/**
 * Custom hook for managing SignalR connection
 * @returns {object} Connection object with methods and state
 */
export const useSignalR = () => {
  const connectionRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionId, setConnectionId] = useState(null);
  const [userCount, setUserCount] = useState(0);

  /**
   * Initialize and establish SignalR connection
   */
  const connect = useCallback(async () => {
    try {
      const connection = new signalR.HubConnectionBuilder()
        .withUrl('http://localhost:5203/hubs/drawing', {
          withCredentials: true,
        })
        .withAutomaticReconnect()
        .withHubProtocol(new signalR.JsonHubProtocol())
        .configureLogging(signalR.LogLevel.Information)
        .build();

      // Set up connection event handlers
      connection.onreconnecting((error) => {
        console.log(`Connection lost due to error "${error}". Reconnecting.`);
        setIsConnected(false);
      });

      connection.onreconnected((connectionId) => {
        console.log(`Connection re-established. Connected with connectionId "${connectionId}".`);
        setIsConnected(true);
        setConnectionId(connectionId);
      });

      connection.onclose((error) => {
        console.log(`Connection closed due to error "${error}".`);
        setIsConnected(false);
      });

      await connection.start();
      console.log('SignalR connected');
      setIsConnected(true);
      setConnectionId(connection.connectionId);

      connectionRef.current = connection;
    } catch (error) {
      console.error('SignalR connection failed: ', error);
      setIsConnected(false);
      // Retry connection after 5 seconds
      setTimeout(connect, 5000);
    }
  }, []);

  /**
   * Disconnect from SignalR
   */
  const disconnect = useCallback(async () => {
    if (connectionRef.current) {
      try {
        await connectionRef.current.stop();
        setIsConnected(false);
      } catch (error) {
        console.error('Error stopping SignalR connection: ', error);
      }
    }
  }, []);

  /**
   * Subscribe to a SignalR event
   */
  const on = useCallback((eventName, callback) => {
    if (connectionRef.current) {
      connectionRef.current.on(eventName, callback);
    }
  }, []);

  /**
   * Unsubscribe from a SignalR event
   */
  const off = useCallback((eventName) => {
    if (connectionRef.current) {
      connectionRef.current.off(eventName);
    }
  }, []);

  /**
   * Invoke a SignalR hub method
   */
  const invoke = useCallback((methodName, ...args) => {
    if (connectionRef.current && isConnected) {
      return connectionRef.current.invoke(methodName, ...args);
    } else {
      console.error('SignalR not connected');
      return Promise.reject(new Error('SignalR not connected'));
    }
  }, [isConnected]);

  return {
    connect,
    disconnect,
    on,
    off,
    invoke,
    isConnected,
    connectionId,
    userCount,
    setUserCount,
  };
};
