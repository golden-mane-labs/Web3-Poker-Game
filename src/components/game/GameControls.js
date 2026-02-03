import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import { useGameState, useGameActions } from '../../context/GameContext';
import { useGlobalState } from '../../context/GlobalContext';

const ControlsWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  max-width: 800px;
  margin: 0 auto;

  @media (max-width: 768px) {
    gap: 10px;
  }
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
`;

const Button = styled.button`
  padding: 14px 32px;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  min-width: 100px;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none !important;
  }

  @media (max-width: 768px) {
    padding: 12px 20px;
    font-size: 0.9rem;
    min-width: 80px;
  }
`;

const FoldButton = styled(Button)`
  background: linear-gradient(135deg, #8b0000, #dc143c);
  color: white;
  border: none;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 0 20px rgba(220, 20, 60, 0.5);
  }
`;

const CheckButton = styled(Button)`
  background: linear-gradient(135deg, #1a5276, #3498db);
  color: white;
  border: none;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 0 20px rgba(52, 152, 219, 0.5);
  }
`;

const CallButton = styled(Button)`
  background: linear-gradient(135deg, #1e8449, #27ae60);
  color: white;
  border: none;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 0 20px rgba(39, 174, 96, 0.5);
  }
`;

const RaiseButton = styled(Button)`
  background: linear-gradient(135deg, #8b6914, #d4af37, #f4d03f);
  color: #1a1a2e;
  border: none;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 0 20px rgba(212, 175, 55, 0.5);
  }
`;

const BetControls = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
`;

const BetSlider = styled.input`
  width: 200px;
  height: 6px;
  -webkit-appearance: none;
  background: linear-gradient(to right, 
    ${({ theme }) => theme.colors.primary} 0%, 
    ${({ theme }) => theme.colors.primary} ${({ progress }) => progress}%, 
    ${({ theme }) => theme.colors.secondaryLight} ${({ progress }) => progress}%, 
    ${({ theme }) => theme.colors.secondaryLight} 100%
  );
  border-radius: 3px;
  outline: none;

  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 20px;
    height: 20px;
    background: ${({ theme }) => theme.colors.primary};
    border-radius: 50%;
    cursor: pointer;
    box-shadow: 0 0 10px rgba(212, 175, 55, 0.5);
  }

  &::-moz-range-thumb {
    width: 20px;
    height: 20px;
    background: ${({ theme }) => theme.colors.primary};
    border-radius: 50%;
    cursor: pointer;
    border: none;
  }
`;

const BetAmount = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const BetInput = styled.input`
  width: 100px;
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.3);
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  color: ${({ theme }) => theme.colors.primary};
  font-weight: 600;
  font-size: 1rem;
  text-align: center;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    outline: none;
  }
`;

const QuickBets = styled.div`
  display: flex;
  gap: 6px;
`;

const QuickBetButton = styled.button`
  padding: 6px 12px;
  font-size: 0.75rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  border-radius: 15px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.secondary};
  }
`;

const WaitingMessage = styled.div`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 1rem;
  padding: 20px;
  text-align: center;
`;

function GameControls() {
  const { currentTable } = useGameState();
  const { player } = useGlobalState();
  const { fold, check, call, raise } = useGameActions();
  
  const [raiseAmount, setRaiseAmount] = useState(0);

  // Calculate game state
  const gameInfo = useMemo(() => {
    if (!currentTable || !player) return null;

    const mySeat = currentTable.seats.find(s => s.player?.id === player.id);
    if (!mySeat) return null;

    const isMyTurn = mySeat.isTurn;
    const myStack = mySeat.stack || 0;
    const myCurrentBet = mySeat.bet || 0;
    const currentBet = currentTable.currentBet || 0;
    const amountToCall = Math.max(0, currentBet - myCurrentBet);
    const minRaise = currentTable.minRaise || currentTable.bigBlind;
    const minRaiseTotal = currentBet + minRaise;
    const canCheck = amountToCall === 0;
    const canCall = amountToCall > 0 && amountToCall <= myStack;
    const canRaise = myStack > amountToCall;

    return {
      isMyTurn,
      myStack,
      myCurrentBet,
      currentBet,
      amountToCall,
      minRaise,
      minRaiseTotal,
      canCheck,
      canCall,
      canRaise,
      isFolded: mySeat.isFolded,
      isAllIn: mySeat.isAllIn,
      pot: currentTable.pot,
    };
  }, [currentTable, player]);

  // Initialize raise amount when it's player's turn
  React.useEffect(() => {
    if (gameInfo?.isMyTurn && gameInfo.canRaise) {
      setRaiseAmount(gameInfo.minRaiseTotal);
    }
  }, [gameInfo?.isMyTurn, gameInfo?.minRaiseTotal, gameInfo?.canRaise]);

  if (!gameInfo) {
    return <WaitingMessage>Join a table to play</WaitingMessage>;
  }

  if (gameInfo.isFolded) {
    return <WaitingMessage>You folded this hand</WaitingMessage>;
  }

  if (gameInfo.isAllIn) {
    return <WaitingMessage>You're all-in!</WaitingMessage>;
  }

  if (!gameInfo.isMyTurn) {
    return <WaitingMessage>Waiting for your turn...</WaitingMessage>;
  }

  const handleRaiseChange = (value) => {
    const numValue = parseInt(value) || gameInfo.minRaiseTotal;
    setRaiseAmount(Math.min(Math.max(numValue, gameInfo.minRaiseTotal), gameInfo.myStack + gameInfo.myCurrentBet));
  };

  const sliderProgress = ((raiseAmount - gameInfo.minRaiseTotal) / 
    (gameInfo.myStack + gameInfo.myCurrentBet - gameInfo.minRaiseTotal)) * 100;

  return (
    <ControlsWrapper>
      <ActionButtons>
        <FoldButton onClick={() => fold(player.id)}>
          Fold
        </FoldButton>

        {gameInfo.canCheck ? (
          <CheckButton onClick={() => check(player.id)}>
            Check
          </CheckButton>
        ) : (
          <CallButton 
            onClick={() => call(player.id)}
            disabled={!gameInfo.canCall}
          >
            Call {gameInfo.amountToCall.toLocaleString()}
          </CallButton>
        )}

        {gameInfo.canRaise && (
          <RaiseButton onClick={() => raise(player.id, raiseAmount)}>
            Raise to {raiseAmount.toLocaleString()}
          </RaiseButton>
        )}
      </ActionButtons>

      {gameInfo.canRaise && (
        <BetControls>
          <BetAmount>
            <BetInput
              type="number"
              value={raiseAmount}
              onChange={(e) => handleRaiseChange(e.target.value)}
              min={gameInfo.minRaiseTotal}
              max={gameInfo.myStack + gameInfo.myCurrentBet}
            />
          </BetAmount>
          
          <BetSlider
            type="range"
            min={gameInfo.minRaiseTotal}
            max={gameInfo.myStack + gameInfo.myCurrentBet}
            value={raiseAmount}
            onChange={(e) => handleRaiseChange(e.target.value)}
            progress={sliderProgress}
          />

          <QuickBets>
            <QuickBetButton onClick={() => handleRaiseChange(gameInfo.minRaiseTotal)}>
              Min
            </QuickBetButton>
            <QuickBetButton onClick={() => handleRaiseChange(Math.floor(gameInfo.pot / 2 + gameInfo.currentBet))}>
              1/2 Pot
            </QuickBetButton>
            <QuickBetButton onClick={() => handleRaiseChange(gameInfo.pot + gameInfo.currentBet)}>
              Pot
            </QuickBetButton>
            <QuickBetButton onClick={() => handleRaiseChange(gameInfo.myStack + gameInfo.myCurrentBet)}>
              All-In
            </QuickBetButton>
          </QuickBets>
        </BetControls>
      )}
    </ControlsWrapper>
  );
}

export default GameControls;
