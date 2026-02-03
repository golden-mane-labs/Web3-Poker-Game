import React, { createContext, useContext, useReducer, useCallback } from 'react';

const initialState = {
  player: null,
  walletAddress: null,
  username: null,
  chips: 0,
  tables: [],
  players: [],
  isLoading: false,
  error: null,
};

const ACTIONS = {
  SET_PLAYER: 'SET_PLAYER',
  SET_WALLET: 'SET_WALLET',
  SET_CHIPS: 'SET_CHIPS',
  SET_TABLES: 'SET_TABLES',
  SET_PLAYERS: 'SET_PLAYERS',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  RESET: 'RESET',
};

function globalReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_PLAYER:
      return {
        ...state,
        player: action.payload,
        walletAddress: action.payload?.walletAddress || action.payload?.id,
        username: action.payload?.name,
        chips: action.payload?.bankroll || action.payload?.chipsAmount || 0,
      };
    case ACTIONS.SET_WALLET:
      return {
        ...state,
        walletAddress: action.payload.walletAddress,
        username: action.payload.username,
      };
    case ACTIONS.SET_CHIPS:
      return {
        ...state,
        chips: action.payload,
      };
    case ACTIONS.SET_TABLES:
      return {
        ...state,
        tables: action.payload,
      };
    case ACTIONS.SET_PLAYERS:
      return {
        ...state,
        players: action.payload,
      };
    case ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };
    case ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
      };
    case ACTIONS.RESET:
      return initialState;
    default:
      return state;
  }
}

const GlobalStateContext = createContext(null);
const GlobalDispatchContext = createContext(null);

export function GlobalStateProvider({ children }) {
  const [state, dispatch] = useReducer(globalReducer, initialState);

  return (
    <GlobalStateContext.Provider value={state}>
      <GlobalDispatchContext.Provider value={dispatch}>
        {children}
      </GlobalDispatchContext.Provider>
    </GlobalStateContext.Provider>
  );
}

export function useGlobalState() {
  const context = useContext(GlobalStateContext);
  if (context === null) {
    throw new Error('useGlobalState must be used within GlobalStateProvider');
  }
  return context;
}

export function useGlobalDispatch() {
  const context = useContext(GlobalDispatchContext);
  if (context === null) {
    throw new Error('useGlobalDispatch must be used within GlobalStateProvider');
  }
  return context;
}

export function useGlobalActions() {
  const dispatch = useGlobalDispatch();

  const setPlayer = useCallback((player) => {
    dispatch({ type: ACTIONS.SET_PLAYER, payload: player });
  }, [dispatch]);

  const setWallet = useCallback((walletAddress, username) => {
    dispatch({ type: ACTIONS.SET_WALLET, payload: { walletAddress, username } });
  }, [dispatch]);

  const setChips = useCallback((chips) => {
    dispatch({ type: ACTIONS.SET_CHIPS, payload: chips });
  }, [dispatch]);

  const setTables = useCallback((tables) => {
    dispatch({ type: ACTIONS.SET_TABLES, payload: tables });
  }, [dispatch]);

  const setPlayers = useCallback((players) => {
    dispatch({ type: ACTIONS.SET_PLAYERS, payload: players });
  }, [dispatch]);

  const setLoading = useCallback((isLoading) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: isLoading });
  }, [dispatch]);

  const setError = useCallback((error) => {
    dispatch({ type: ACTIONS.SET_ERROR, payload: error });
  }, [dispatch]);

  const reset = useCallback(() => {
    dispatch({ type: ACTIONS.RESET });
  }, [dispatch]);

  return {
    setPlayer,
    setWallet,
    setChips,
    setTables,
    setPlayers,
    setLoading,
    setError,
    reset,
  };
}
