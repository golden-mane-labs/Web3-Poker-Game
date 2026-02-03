import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { GlobalStateProvider } from './context/GlobalContext';
import { WebSocketProvider } from './context/WebSocketContext';
import { GameStateProvider } from './context/GameContext';
import { Web3Provider } from './context/Web3Context';
import ConnectWallet from './pages/ConnectWallet';
import Lobby from './pages/Lobby';
import Play from './pages/Play';
import NotFound from './pages/NotFound';
import theme from './styles/theme';
import GlobalStyles from './styles/GlobalStyles';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <Web3Provider>
        <GlobalStateProvider>
          <WebSocketProvider>
            <GameStateProvider>
              <Router>
                <Routes>
                  <Route path="/" element={<ConnectWallet />} />
                  <Route path="/lobby" element={<Lobby />} />
                  <Route path="/play" element={<Play />} />
                  <Route path="/play/:tableId" element={<Play />} />
                  <Route path="/404" element={<NotFound />} />
                  <Route path="*" element={<Navigate to="/404" replace />} />
                </Routes>
              </Router>
            </GameStateProvider>
          </WebSocketProvider>
        </GlobalStateProvider>
      </Web3Provider>
    </ThemeProvider>
  );
}

export default App;
