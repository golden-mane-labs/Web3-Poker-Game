import React from 'react';
import styled, { keyframes } from 'styled-components';
import PokerCard from './PokerCard';

const dealCard = keyframes`
  from {
    transform: translateY(-30px) scale(0.8);
    opacity: 0;
  }
  to {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
`;

const CardsContainer = styled.div`
  display: flex;
  gap: 8px;
  padding: 15px 25px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 15px;
  min-height: 90px;
  align-items: center;
  justify-content: center;
`;

const CardSlot = styled.div`
  animation: ${dealCard} 0.4s ease forwards;
  animation-delay: ${({ delay }) => delay}ms;
  opacity: 0;
`;

const EmptySlot = styled.div`
  width: 60px;
  height: 84px;
  border: 2px dashed rgba(212, 175, 55, 0.2);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(212, 175, 55, 0.3);
  font-size: 0.7rem;
`;

function CommunityCards({ cards = [] }) {
  const displayCards = [...cards];
  
  // Pad to 5 slots
  while (displayCards.length < 5) {
    displayCards.push(null);
  }

  return (
    <CardsContainer>
      {displayCards.map((card, index) => (
        card ? (
          <CardSlot key={index} delay={index * 100}>
            <PokerCard card={card} />
          </CardSlot>
        ) : (
          <EmptySlot key={index}>
            {index < 3 ? 'Flop' : index === 3 ? 'Turn' : 'River'}
          </EmptySlot>
        )
      ))}
    </CardsContainer>
  );
}

export default CommunityCards;
