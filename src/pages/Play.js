import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { useGlobalState } from '../context/GlobalContext';
import { useGameState, useGameActions } from '../context/GameContext';
import { useWebSocket } from '../context/WebSocketContext';
import { useWeb3 } from '../context/Web3Context';
import PokerTable from '../components/game/PokerTable';
import GameControls from '../components/game/GameControls';
import GameInfo from '../components/game/GameInfo';

const PageWrapper = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.backgroundGradient};
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: 
      radial-gradient(ellipse at center, transparent 0%, rgba(0, 0, 0, 0.5) 100%);
    pointer-events: none;
  }
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 30px;
  background: ${({ theme }) => theme.colors.glass};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  position: relative;
  z-index: 10;
`;

const Logo = styled.h1`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.4rem;
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primaryDark}, ${({ theme }) => theme.colors.primary});
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  cursor: pointer;
`;

const HeaderCenter = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const TableName = styled.div`
  color: ${({ theme }) => theme.colors.text};
  font-weight: 500;

  span {
    color: ${({ theme }) => theme.colors.textMuted};
    font-size: 0.875rem;
    margin-left: 8px;
  }
`;

const WalletBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(98, 126, 234, 0.2);
  padding: 6px 12px;
  border-radius: 15px;
  font-family: monospace;
  font-size: 0.8rem;
  color: #627eea;

  .dot {
    width: 6px;
    height: 6px;
    background: #27ae60;
    border-radius: 50%;
  }
`;

const LeaveButton = styled.button`
  background: transparent;
  border: 2px solid ${({ theme }) => theme.colors.danger};
  color: ${({ theme }) => theme.colors.danger};
  padding: 8px 20px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.danger};
    color: white;
  }
`;

const GameArea = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  z-index: 1;
`;

const TableContainer = styled.div`
  width: 100%;
  max-width: 1000px;
  position: relative;
`;

const Footer = styled.footer`
  padding: 20px;
  position: relative;
  z-index: 10;
`;

const WinnerAnnouncement = styled.div`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: ${({ theme }) => theme.colors.glass};
  backdrop-filter: blur(20px);
  border: 2px solid ${({ theme }) => theme.colors.primary};
  border-radius: 20px;
  padding: 30px 60px;
  text-align: center;
  z-index: 100;
  animation: popIn 0.5s ease;

  @keyframes popIn {
    0% {
      transform: translate(-50%, -50%) scale(0.5);
      opacity: 0;
    }
    70% {
      transform: translate(-50%, -50%) scale(1.1);
    }
    100% {
      transform: translate(-50%, -50%) scale(1);
      opacity: 1;
    }
  }

  h2 {
    color: ${({ theme }) => theme.colors.primary};
    margin-bottom: 10px;
  }

  p {
    color: ${({ theme }) => theme.colors.text};
    font-size: 1.2rem;

    span {
      color: ${({ theme }) => theme.colors.success};
      font-weight: 600;
    }
  }

  .hand {
    color: ${({ theme }) => theme.colors.textSecondary};
    font-size: 0.9rem;
    margin-top: 8px;
  }
`;

const LoadingOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: ${({ theme }) => theme.colors.overlay};
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  flex-direction: column;
  gap: 20px;

  h2 {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const Spinner = styled.div`
  width: 50px;
  height: 50px;
  border: 4px solid ${({ theme }) => theme.colors.border};
  border-top-color: ${({ theme }) => theme.colors.primary};
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

function Play() {
  const navigate = useNavigate();
  const { tableId } = useParams();
  const { player } = useGlobalState();
  const { currentTable, lastWinners } = useGameState();
  const { leaveTable, joinTable } = useGameActions();
  const { isConnected } = useWebSocket();
  const { address, getShortAddress, isConnected: isWalletConnected } = useWeb3();

  // Redirect if not connected
  useEffect(() => {
    if (!isWalletConnected) {
      navigate('/');
      return;
    }

    if (tableId && !currentTable && player && isConnected) {
      joinTable(tableId, player.id);
    }
  }, [player, isConnected, navigate, tableId, currentTable, joinTable, isWalletConnected]);

  const handleLeave = () => {
    if (player) {
      leaveTable(player.id);
    }
    navigate('/lobby');
  };

  const handleLogoClick = () => {
    if (window.confirm('Leave the table and return to lobby?')) {
      handleLeave();
    }
  };

  const showWinner = lastWinners && lastWinners.length > 0 && 
    currentTable?.gameState === 'showdown';

  if (!currentTable) {
    return (
      <LoadingOverlay>
        <Spinner />
        <h2>Joining Table...</h2>
      </LoadingOverlay>
    );
  }

  return (
    <PageWrapper>
      <Header>
        <Logo onClick={handleLogoClick}>GOLDENMANE</Logo>
        <HeaderCenter>
          <TableName>
            {currentTable.name}
            <span>Blinds: {currentTable.minBet}/{currentTable.bigBlind}</span>
          </TableName>
          <WalletBadge>
            <span className="dot"></span>
            {getShortAddress(address)}
          </WalletBadge>
        </HeaderCenter>
        <LeaveButton onClick={handleLeave}>Leave Table</LeaveButton>
      </Header>

      <GameArea>
        <TableContainer>
          <GameInfo />
          <PokerTable />
        </TableContainer>
      </GameArea>

      <Footer>
        <GameControls />
      </Footer>

      {showWinner && lastWinners.map((winner, index) => (
        <WinnerAnnouncement key={index}>
          <h2>Winner!</h2>
          <p>
            {winner.playerName} wins <span>{winner.amount.toLocaleString()}</span> chips
          </p>
          {winner.hand && <p className="hand">{winner.hand}</p>}
        </WinnerAnnouncement>
      ))}
    </PageWrapper>
  );
}

export default Play;
