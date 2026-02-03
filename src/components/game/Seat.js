import React from 'react';
import styled, { css, keyframes } from 'styled-components';
import PokerCard from './PokerCard';

const pulse = keyframes`
  0%, 100% { box-shadow: 0 0 10px rgba(212, 175, 55, 0.5); }
  50% { box-shadow: 0 0 25px rgba(212, 175, 55, 0.8); }
`;

const SeatContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 120px;

  @media (max-width: 768px) {
    min-width: 80px;
    transform: scale(0.85);
  }
`;

const PlayerBox = styled.div`
  background: ${({ isEmpty, theme }) => 
    isEmpty ? 'rgba(255, 255, 255, 0.05)' : theme.colors.glass};
  border: 2px solid ${({ isCurrentTurn, isMe, isEmpty, theme }) => {
    if (isEmpty) return 'rgba(255, 255, 255, 0.1)';
    if (isCurrentTurn) return theme.colors.primary;
    if (isMe) return theme.colors.accentBlue;
    return theme.colors.border;
  }};
  border-radius: 12px;
  padding: ${({ isEmpty }) => isEmpty ? '15px 20px' : '10px 15px'};
  min-width: 100px;
  text-align: center;
  position: relative;
  transition: all 0.3s ease;

  ${({ isCurrentTurn }) => isCurrentTurn && css`
    animation: ${pulse} 1.5s ease infinite;
  `}

  ${({ isFolded }) => isFolded && css`
    opacity: 0.5;
    filter: grayscale(50%);
  `}

  ${({ isWinner }) => isWinner && css`
    border-color: #27ae60;
    box-shadow: 0 0 30px rgba(39, 174, 96, 0.6);
  `}
`;

const EmptySeat = styled.div`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.8rem;
`;

const PlayerName = styled.div`
  color: ${({ isMe, theme }) => isMe ? theme.colors.accentBlue : theme.colors.text};
  font-weight: 600;
  font-size: 0.85rem;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100px;
`;

const Stack = styled.div`
  color: ${({ theme }) => theme.colors.primary};
  font-weight: 600;
  font-size: 0.9rem;
`;

const Cards = styled.div`
  display: flex;
  gap: -10px;
  margin-bottom: 8px;
  justify-content: center;
`;

const BetAmount = styled.div`
  position: absolute;
  bottom: -25px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.7);
  color: ${({ theme }) => theme.colors.warning};
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
`;

const Badge = styled.div`
  position: absolute;
  top: -10px;
  background: ${({ type, theme }) => {
    switch(type) {
      case 'dealer': return theme.colors.primary;
      case 'sb': return '#3498db';
      case 'bb': return '#9b59b6';
      default: return theme.colors.secondary;
    }
  }};
  color: ${({ type }) => type === 'dealer' ? '#1a1a2e' : 'white'};
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
`;

const DealerBadge = styled(Badge)`
  right: -10px;
`;

const BlindBadge = styled(Badge)`
  left: -10px;
`;

const LastAction = styled.div`
  position: absolute;
  top: -30px;
  left: 50%;
  transform: translateX(-50%);
  background: ${({ action, theme }) => {
    switch(action?.toLowerCase()) {
      case 'fold': return 'rgba(231, 76, 60, 0.8)';
      case 'check': return 'rgba(52, 152, 219, 0.8)';
      case 'call': return 'rgba(46, 204, 113, 0.8)';
      case 'raise': 
      case 'all-in': return 'rgba(155, 89, 182, 0.8)';
      case 'winner': return 'rgba(39, 174, 96, 0.9)';
      default: return 'rgba(255, 255, 255, 0.2)';
    }
  }};
  color: white;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  white-space: nowrap;
`;

function Seat({ 
  seat, 
  seatNumber, 
  isDealer, 
  isSmallBlind, 
  isBigBlind, 
  isCurrentTurn,
  isMe 
}) {
  if (seat.isEmpty) {
    return (
      <SeatContainer>
        <PlayerBox isEmpty>
          <EmptySeat>Seat {seatNumber + 1}</EmptySeat>
        </PlayerBox>
      </SeatContainer>
    );
  }

  const { player, stack, hand, bet, isFolded, lastAction } = seat;
  const isWinner = lastAction === 'Winner';

  return (
    <SeatContainer>
      <PlayerBox 
        isCurrentTurn={isCurrentTurn} 
        isMe={isMe} 
        isFolded={isFolded}
        isWinner={isWinner}
      >
        {lastAction && (
          <LastAction action={lastAction}>
            {lastAction}
          </LastAction>
        )}

        {isDealer && <DealerBadge type="dealer">D</DealerBadge>}
        {isSmallBlind && !isDealer && <BlindBadge type="sb">SB</BlindBadge>}
        {isBigBlind && <BlindBadge type="bb">BB</BlindBadge>}

        {hand && hand.length > 0 && !isFolded && (
          <Cards>
            {hand.map((card, index) => (
              <PokerCard 
                key={index} 
                card={card} 
                small
                faceDown={card === 'XX'}
              />
            ))}
          </Cards>
        )}

        <PlayerName isMe={isMe}>
          {isMe ? '(You) ' : ''}{player?.name || 'Player'}
        </PlayerName>
        <Stack>{stack?.toLocaleString() || 0}</Stack>

        {bet > 0 && <BetAmount>{bet.toLocaleString()}</BetAmount>}
      </PlayerBox>
    </SeatContainer>
  );
}

export default Seat;
