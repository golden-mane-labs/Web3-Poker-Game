import React from 'react';
import styled from 'styled-components';
import { useGameState } from '../../context/GameContext';

const InfoBar = styled.div`
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-bottom: 10px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    gap: 15px;
  }
`;

const InfoItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  background: ${({ theme }) => theme.colors.glass};
  padding: 8px 16px;
  border-radius: 20px;
  border: 1px solid ${({ theme }) => theme.colors.borderLight};

  label {
    font-size: 0.75rem;
    color: ${({ theme }) => theme.colors.textMuted};
    text-transform: uppercase;
  }

  span {
    font-weight: 600;
    color: ${({ theme, highlight }) => highlight ? theme.colors.primary : theme.colors.text};
  }
`;

const GameState = styled.span`
  text-transform: capitalize;
  color: ${({ state, theme }) => {
    switch(state) {
      case 'preflop': return '#3498db';
      case 'flop': return '#27ae60';
      case 'turn': return '#f39c12';
      case 'river': return '#9b59b6';
      case 'showdown': return '#e74c3c';
      default: return theme.colors.textMuted;
    }
  }};
`;

function GameInfo() {
  const { currentTable } = useGameState();

  if (!currentTable) return null;

  const { gameState, pot, handNumber, bigBlind, minBet } = currentTable;

  return (
    <InfoBar>
      <InfoItem>
        <label>Hand #</label>
        <span>{handNumber || 0}</span>
      </InfoItem>
      
      <InfoItem>
        <label>Stage</label>
        <GameState state={gameState}>{gameState || 'Waiting'}</GameState>
      </InfoItem>

      <InfoItem>
        <label>Pot</label>
        <span highlight>{pot?.toLocaleString() || 0}</span>
      </InfoItem>

      <InfoItem>
        <label>Blinds</label>
        <span>{minBet} / {bigBlind}</span>
      </InfoItem>
    </InfoBar>
  );
}

export default GameInfo;
