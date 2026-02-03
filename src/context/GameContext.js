import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { useWebSocket, SOCKET_EVENTS } from './WebSocketContext';

const initialState = {
  currentTable: null,
  mySeatNumber: null,
  messages: [],
  isMyTurn: false,
  turnTimeRemaining: 0,
  lastWinners: [],
};

const ACTIONS = {
  SET_TABLE: 'SET_TABLE',
  SET_SEAT: 'SET_SEAT',
  ADD_MESSAGE: 'ADD_MESSAGE',
  SET_TURN: 'SET_TURN',
  SET_WINNERS: 'SET_WINNERS',
  RESET: 'RESET',
};

function gameReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_TABLE:
      return {
        ...state,
        currentTable: action.payload,
        lastWinners: action.payload?.lastWinners || state.lastWinners,
      };
    case ACTIONS.SET_SEAT:
      return {
        ...state,
        mySeatNumber: action.payload,
      };
    case ACTIONS.ADD_MESSAGE:
      return {
        ...state,
        messages: [...state.messages.slice(-49), action.payload],
      };
    case ACTIONS.SET_TURN:
      return {
        ...state,
        isMyTurn: action.payload.isMyTurn,
        turnTimeRemaining: action.payload.timeRemaining,
      };
    case ACTIONS.SET_WINNERS:
      return {
        ...state,
        lastWinners: action.payload,
      };
    case ACTIONS.RESET:
      return initialState;
    default:
      return state;
  }
}

const GameStateContext = createContext(null);
const GameDispatchContext = createContext(null);

export function GameStateProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const { on, off, emit, isConnected } = useWebSocket();

  useEffect(() => {
    if (!isConnected) return;

    const handleTableUpdate = (data) => {
      if (data.table) {
        dispatch({ type: ACTIONS.SET_TABLE, payload: data.table });
      }
    };

    const handleTableJoined = (data) => {
      dispatch({ type: ACTIONS.SET_TABLE, payload: data.table });
      dispatch({ type: ACTIONS.SET_SEAT, payload: data.seatNumber });
    };

    const handleTableLeft = () => {
      dispatch({ type: ACTIONS.RESET });
    };

    const handleChatMessage = (data) => {
      dispatch({ type: ACTIONS.ADD_MESSAGE, payload: data });
    };

    on(SOCKET_EVENTS.SC_TABLE_UPDATED, handleTableUpdate);
    on(SOCKET_EVENTS.SC_TABLE_JOINED, handleTableJoined);
    on(SOCKET_EVENTS.SC_TABLE_LEFT, handleTableLeft);
    on(SOCKET_EVENTS.SC_CHAT_MESSAGE, handleChatMessage);

    return () => {
      off(SOCKET_EVENTS.SC_TABLE_UPDATED, handleTableUpdate);
      off(SOCKET_EVENTS.SC_TABLE_JOINED, handleTableJoined);
      off(SOCKET_EVENTS.SC_TABLE_LEFT, handleTableLeft);
      off(SOCKET_EVENTS.SC_CHAT_MESSAGE, handleChatMessage);
    };
  }, [isConnected, on, off]);

  return (
    <GameStateContext.Provider value={state}>
      <GameDispatchContext.Provider value={dispatch}>
        {children}
      </GameDispatchContext.Provider>
    </GameStateContext.Provider>
  );
}

export function useGameState() {
  const context = useContext(GameStateContext);
  if (context === null) {
    throw new Error('useGameState must be used within GameStateProvider');
  }
  return context;
}

export function useGameDispatch() {
  const context = useContext(GameDispatchContext);
  if (context === null) {
    throw new Error('useGameDispatch must be used within GameStateProvider');
  }
  return context;
}

export function useGameActions() {
  const dispatch = useGameDispatch();
  const { emit } = useWebSocket();
  const { currentTable, mySeatNumber } = useGameState();

  const joinTable = useCallback((tableId, playerId, buyIn) => {
    emit(SOCKET_EVENTS.CS_JOIN_TABLE, { tableId, playerId, buyIn });
  }, [emit]);

  const leaveTable = useCallback((playerId) => {
    if (currentTable) {
      emit(SOCKET_EVENTS.CS_LEAVE_TABLE, { 
        tableId: currentTable.id, 
        playerId 
      });
    }
  }, [emit, currentTable]);

  const fold = useCallback((playerId) => {
    if (currentTable) {
      emit(SOCKET_EVENTS.CS_FOLD, { 
        tableId: currentTable.id, 
        playerId 
      });
    }
  }, [emit, currentTable]);

  const check = useCallback((playerId) => {
    if (currentTable) {
      emit(SOCKET_EVENTS.CS_CHECK, { 
        tableId: currentTable.id, 
        playerId 
      });
    }
  }, [emit, currentTable]);

  const call = useCallback((playerId) => {
    if (currentTable) {
      emit(SOCKET_EVENTS.CS_CALL, { 
        tableId: currentTable.id, 
        playerId 
      });
    }
  }, [emit, currentTable]);

  const raise = useCallback((playerId, amount) => {
    if (currentTable) {
      emit(SOCKET_EVENTS.CS_RAISE, { 
        tableId: currentTable.id, 
        playerId, 
        amount 
      });
    }
  }, [emit, currentTable]);

  const rebuy = useCallback((playerId, amount) => {
    if (currentTable) {
      emit(SOCKET_EVENTS.CS_REBUY, { 
        tableId: currentTable.id, 
        playerId, 
        amount 
      });
    }
  }, [emit, currentTable]);

  const sendChat = useCallback((playerId, message) => {
    emit(SOCKET_EVENTS.CS_CHAT, { 
      tableId: currentTable?.id, 
      playerId, 
      message 
    });
  }, [emit, currentTable]);

  const resetGame = useCallback(() => {
    dispatch({ type: ACTIONS.RESET });
  }, [dispatch]);

  return {
    joinTable,
    leaveTable,
    fold,
    check,
    call,
    raise,
    rebuy,
    sendChat,
    resetGame,
  };
}
