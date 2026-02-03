import React from 'react';
import styled from 'styled-components';
import { useGameState } from '../../context/GameContext';
import { useGlobalState } from '../../context/GlobalContext';
import Seat from './Seat';
import CommunityCards from './CommunityCards';

const TableWrapper = styled.div`
  position: relative;
  width: 100%;
  padding-top: 60%; /* 5:3 aspect ratio */
  margin: 40px 0;
`;

const TableSurface = styled.div`
  position: absolute;
  top: 0;
  left: 5%;
  right: 5%;
  bottom: 0;
  background: radial-gradient(ellipse at center, #1a5c36 0%, #0d4028 70%, #0a3020 100%);
  border-radius: 50%;
  border: 14px solid #8b6914;
  box-shadow: 
    0 0 0 4px #5a4510,
    0 0 60px rgba(212, 175, 55, 0.3),
    inset 0 0 100px rgba(0, 0, 0, 0.4);

  &::before {
    content: '';
    position: absolute;
    top: 5%;
    left: 5%;
    right: 5%;
    bottom: 5%;
    border: 2px solid rgba(212, 175, 55, 0.25);
    border-radius: 50%;
    pointer-events: none;
  }
`;

const CenterArea = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
`;

const PotDisplay = styled.div`
  background: rgba(0, 0, 0, 0.5);
  padding: 8px 24px;
  border-radius: 20px;
  color: ${({ theme }) => theme.colors.primary};
  font-weight: 600;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid rgba(212, 175, 55, 0.3);

  &::before {
    content: '💰';
  }
`;

const LogoMark = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.5rem;
  color: rgba(212, 175, 55, 0.15);
  letter-spacing: 4px;
  white-space: nowrap;
  pointer-events: none;
  z-index: 0;
`;

// Seat positions around the table (percentage based)
const seatPositions = [
  { top: '85%', left: '50%', transform: 'translate(-50%, -50%)' }, // Bottom center
  { top: '70%', left: '10%', transform: 'translate(-50%, -50%)' }, // Bottom left
  { top: '30%', left: '10%', transform: 'translate(-50%, -50%)' }, // Top left
  { top: '15%', left: '50%', transform: 'translate(-50%, -50%)' }, // Top center
  { top: '30%', left: '90%', transform: 'translate(-50%, -50%)' }, // Top right
  { top: '70%', left: '90%', transform: 'translate(-50%, -50%)' }, // Bottom right
];

const SeatWrapper = styled.div`
  position: absolute;
  top: ${({ position }) => position.top};
  left: ${({ position }) => position.left};
  transform: ${({ position }) => position.transform};
  z-index: 5;
`;

function PokerTable() {
  const { currentTable, mySeatNumber } = useGameState();
  const { player } = useGlobalState();

  if (!currentTable) return null;

  const { seats, pot, communityCards, dealerPosition, smallBlindPosition, bigBlindPosition, currentTurn } = currentTable;

  return (
    <TableWrapper>
      <TableSurface>
        <LogoMark>GOLDENMANE</LogoMark>
        
        <CenterArea>
          <CommunityCards cards={communityCards} />
          {pot > 0 && <PotDisplay>{pot.toLocaleString()}</PotDisplay>}
        </CenterArea>

        {seats.map((seat, index) => (
          <SeatWrapper key={index} position={seatPositions[index]}>
            <Seat
              seat={seat}
              seatNumber={index}
              isDealer={dealerPosition === index}
              isSmallBlind={smallBlindPosition === index}
              isBigBlind={bigBlindPosition === index}
              isCurrentTurn={currentTurn === index}
              isMe={seat.player?.id === player?.id}
            />
          </SeatWrapper>
        ))}
      </TableSurface>
    </TableWrapper>
  );
}

export default PokerTable;
