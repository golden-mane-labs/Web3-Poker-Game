import React from 'react';
import styled, { css, keyframes } from 'styled-components';

const dealAnimation = keyframes`
  from {
    transform: translateY(-50px) rotate(180deg);
    opacity: 0;
  }
  to {
    transform: translateY(0) rotate(0);
    opacity: 1;
  }
`;

const CardWrapper = styled.div`
  width: ${({ small }) => small ? '40px' : '60px'};
  height: ${({ small }) => small ? '56px' : '84px'};
  border-radius: ${({ small }) => small ? '4px' : '6px'};
  background: ${({ faceDown }) => 
    faceDown 
      ? 'linear-gradient(135deg, #1a1a2e 0%, #2d2d44 50%, #1a1a2e 100%)'
      : 'linear-gradient(135deg, #fff 0%, #f5f5f5 100%)'};
  border: ${({ small }) => small ? '1px' : '2px'} solid ${({ faceDown }) => 
    faceDown ? '#d4af37' : '#ddd'};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  animation: ${dealAnimation} 0.3s ease forwards;
  margin: 0 -5px;

  ${({ faceDown }) => faceDown && css`
    &::after {
      content: '';
      position: absolute;
      top: 4px;
      left: 4px;
      right: 4px;
      bottom: 4px;
      border: 1px solid rgba(212, 175, 55, 0.3);
      border-radius: 3px;
      background: repeating-linear-gradient(
        45deg,
        transparent,
        transparent 4px,
        rgba(212, 175, 55, 0.1) 4px,
        rgba(212, 175, 55, 0.1) 8px
      );
    }
  `}
`;

const Rank = styled.div`
  font-size: ${({ small }) => small ? '14px' : '20px'};
  font-weight: 700;
  color: ${({ color }) => color};
  line-height: 1;
`;

const Suit = styled.div`
  font-size: ${({ small }) => small ? '16px' : '24px'};
  color: ${({ color }) => color};
  line-height: 1;
`;

const CornerMark = styled.div`
  position: absolute;
  top: ${({ small }) => small ? '2px' : '4px'};
  left: ${({ small }) => small ? '3px' : '5px'};
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: ${({ small }) => small ? '8px' : '10px'};
  font-weight: 700;
  color: ${({ color }) => color};
  line-height: 1.1;
`;

const SUITS = {
  's': { symbol: '♠', color: '#2c3e50', name: 'spades' },
  'h': { symbol: '♥', color: '#e74c3c', name: 'hearts' },
  'd': { symbol: '♦', color: '#e74c3c', name: 'diamonds' },
  'c': { symbol: '♣', color: '#2c3e50', name: 'clubs' },
};

const RANKS = {
  'T': '10',
  'J': 'J',
  'Q': 'Q',
  'K': 'K',
  'A': 'A',
};

function PokerCard({ card, small = false, faceDown = false }) {
  if (!card || card === 'XX' || faceDown) {
    return <CardWrapper small={small} faceDown />;
  }

  const rank = card.slice(0, -1);
  const suitKey = card.slice(-1).toLowerCase();
  const suit = SUITS[suitKey] || SUITS['s'];
  const displayRank = RANKS[rank] || rank;

  return (
    <CardWrapper small={small}>
      <CornerMark small={small} color={suit.color}>
        <span>{displayRank}</span>
        <span>{suit.symbol}</span>
      </CornerMark>
      <Rank small={small} color={suit.color}>{displayRank}</Rank>
      <Suit small={small} color={suit.color}>{suit.symbol}</Suit>
    </CardWrapper>
  );
}

export default PokerCard;
