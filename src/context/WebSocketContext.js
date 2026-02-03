import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useGlobalActions } from './GlobalContext';

export const SOCKET_EVENTS = {
  CS_FETCH_LOBBY_INFO: 'CS_FETCH_LOBBY_INFO',
  CS_JOIN_TABLE: 'CS_JOIN_TABLE',
  CS_LEAVE_TABLE: 'CS_LEAVE_TABLE',
  CS_SIT_DOWN: 'CS_SIT_DOWN',
  CS_STAND_UP: 'CS_STAND_UP',
  CS_FOLD: 'CS_FOLD',
  CS_CHECK: 'CS_CHECK',
  CS_CALL: 'CS_CALL',
  CS_RAISE: 'CS_RAISE',
  CS_REBUY: 'CS_REBUY',
  CS_CHAT: 'CS_CHAT',
  CS_DISCONNECT: 'CS_DISCONNECT',
  
  SC_RECEIVE_LOBBY_INFO: 'SC_RECEIVE_LOBBY_INFO',
  SC_TABLE_JOINED: 'SC_TABLE_JOINED',
  SC_TABLE_LEFT: 'SC_TABLE_LEFT',
  SC_TABLE_UPDATED: 'SC_TABLE_UPDATED',
  SC_TABLES_UPDATED: 'SC_TABLES_UPDATED',
  SC_PLAYERS_UPDATED: 'SC_PLAYERS_UPDATED',
  SC_CHAT_MESSAGE: 'SC_CHAT_MESSAGE',
  SC_ERROR: 'SC_ERROR',
};

const WebSocketContext = createContext(null);

export function WebSocketProvider({ children }) {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastError, setLastError] = useState(null);
  const listenersRef = useRef(new Map());
  const { setPlayer, setTables, setPlayers, setError } = useGlobalActions();

  const connect = useCallback(() => {
    if (socketRef.current?.connected) {
      return socketRef.current;
    }

    const serverUrl = process.env.REACT_APP_SERVER_URL || 'http://localhost:7777';
    
    socketRef.current = io(serverUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    const socket = socketRef.current;

    socket.on('connect', () => {
      console.log('🔌 Connected to server');
      setIsConnected(true);
      setLastError(null);
    });

    socket.on('disconnect', (reason) => {
      console.log('🔌 Disconnected:', reason);
      setIsConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('Connection error:', error.message);
      setLastError(error.message);
      setError(error.message);
    });

    socket.on(SOCKET_EVENTS.SC_RECEIVE_LOBBY_INFO, (data) => {
      console.log('📥 Lobby info received:', data);
      if (data.player) setPlayer(data.player);
      if (data.tables) setTables(data.tables);
      if (data.players) setPlayers(data.players);
    });

    socket.on(SOCKET_EVENTS.SC_TABLES_UPDATED, (data) => {
      if (data.tables) setTables(data.tables);
    });

    socket.on(SOCKET_EVENTS.SC_PLAYERS_UPDATED, (data) => {
      if (data.players) setPlayers(data.players);
    });

    socket.on(SOCKET_EVENTS.SC_ERROR, (data) => {
      console.error('Server error:', data.message);
      setLastError(data.message);
    });

    return socket;
  }, [setPlayer, setTables, setPlayers, setError]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.emit(SOCKET_EVENTS.CS_DISCONNECT);
      socketRef.current.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    }
  }, []);

  const emit = useCallback((event, data) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data);
    } else {
      console.warn('Socket not connected, cannot emit:', event);
    }
  }, []);

  const on = useCallback((event, callback) => {
    if (socketRef.current) {
      socketRef.current.on(event, callback);
      
      if (!listenersRef.current.has(event)) {
        listenersRef.current.set(event, []);
      }
      listenersRef.current.get(event).push(callback);
    }
  }, []);

  const off = useCallback((event, callback) => {
    if (socketRef.current) {
      socketRef.current.off(event, callback);
      
      if (listenersRef.current.has(event)) {
        const listeners = listenersRef.current.get(event);
        const index = listeners.indexOf(callback);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  const value = {
    socket: socketRef.current,
    isConnected,
    lastError,
    connect,
    disconnect,
    emit,
    on,
    off,
    EVENTS: SOCKET_EVENTS,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (context === null) {
    throw new Error('useWebSocket must be used within WebSocketProvider');
  }
  return context;
}
