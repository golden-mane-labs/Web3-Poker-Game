import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useGlobalState } from '../context/GlobalContext';
import { useGameActions } from '../context/GameContext';
import { useWebSocket } from '../context/WebSocketContext';
import { useWeb3 } from '../context/Web3Context';

const PageWrapper = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.backgroundGradient};
  padding: 20px;
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 40px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  margin-bottom: 40px;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 20px;
    padding: 20px;
  }
`;

const Logo = styled.h1`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.8rem;
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primaryDark}, ${({ theme }) => theme.colors.primary});
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  cursor: pointer;
`;

const PlayerInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
`;

const WalletBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  background: ${({ theme }) => theme.colors.glass};
  padding: 8px 16px;
  border-radius: 20px;
  border: 1px solid ${({ theme }) => theme.colors.border};

  .dot {
    width: 8px;
    height: 8px;
    background: #27ae60;
    border-radius: 50%;
  }

  span {
    font-family: monospace;
    font-size: 0.9rem;
    color: ${({ theme }) => theme.colors.text};
  }
`;

const ChainBadge = styled.div`
  background: linear-gradient(135deg, #627eea, #3b5998);
  padding: 6px 12px;
  border-radius: 15px;
  font-size: 0.75rem;
  color: white;
  font-weight: 500;
`;

const ChipsDisplay = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  background: ${({ theme }) => theme.colors.glass};
  padding: 10px 20px;
  border-radius: 25px;
  border: 1px solid ${({ theme }) => theme.colors.border};

  span {
    color: ${({ theme }) => theme.colors.primary};
    font-weight: 600;
    font-size: 1.1rem;
  }
`;

const ChipIcon = styled.div`
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primaryDark}, ${({ theme }) => theme.colors.primary});
  border-radius: 50%;
  border: 2px dashed rgba(255, 255, 255, 0.3);
`;

const DisconnectButton = styled.button`
  background: transparent;
  border: 1px solid ${({ theme }) => theme.colors.danger};
  color: ${({ theme }) => theme.colors.danger};
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.danger};
    color: white;
  }
`;

const Content = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 12px;

  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${({ theme }) => theme.colors.border};
  }
`;

const TablesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
`;

const TableCard = styled.div`
  background: ${({ theme }) => theme.colors.glass};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 16px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: ${({ theme }) => theme.shadows.glow};
  }
`;

const TableHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

const TableName = styled.h3`
  font-size: 1.25rem;
  color: ${({ theme }) => theme.colors.primary};
  margin: 0;
`;

const TableStatus = styled.span`
  font-size: 0.75rem;
  padding: 4px 12px;
  border-radius: 20px;
  background: ${({ active, theme }) => 
    active ? 'rgba(39, 174, 96, 0.2)' : 'rgba(255, 255, 255, 0.1)'};
  color: ${({ active, theme }) => 
    active ? theme.colors.success : theme.colors.textMuted};
  text-transform: uppercase;
  font-weight: 600;
`;

const TableInfo = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 20px;
`;

const InfoItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  label {
    font-size: 0.75rem;
    color: ${({ theme }) => theme.colors.textMuted};
    text-transform: uppercase;
  }

  span {
    color: ${({ theme }) => theme.colors.text};
    font-weight: 500;
  }
`;

const PlayerCount = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.9rem;
  margin-bottom: 16px;
`;

const Seats = styled.div`
  display: flex;
  gap: 4px;
`;

const SeatDot = styled.div`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: ${({ filled, theme }) => 
    filled ? theme.colors.primary : theme.colors.secondaryLight};
  border: 1px solid ${({ filled, theme }) => 
    filled ? theme.colors.primaryLight : theme.colors.border};
`;

const JoinButton = styled.button`
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primaryDark}, ${({ theme }) => theme.colors.primary});
  color: ${({ theme }) => theme.colors.secondary};
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    box-shadow: ${({ theme }) => theme.shadows.glow};
  }

  &:disabled {
    background: ${({ theme }) => theme.colors.secondaryLight};
    color: ${({ theme }) => theme.colors.textMuted};
    cursor: not-allowed;
  }
`;

const NoTables = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Web3Info = styled.div`
  background: ${({ theme }) => theme.colors.glass};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
`;

const Web3Label = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textSecondary};

  strong {
    color: ${({ theme }) => theme.colors.text};
  }
`;

function Lobby() {
  const navigate = useNavigate();
  const { player, tables, chips } = useGlobalState();
  const { joinTable } = useGameActions();
  const { isConnected: isSocketConnected } = useWebSocket();
  const { address, chainName, balance, getShortAddress, disconnect, isConnected: isWalletConnected } = useWeb3();

  useEffect(() => {
    if (!isWalletConnected) {
      navigate('/');
    }
  }, [isWalletConnected, navigate]);

  const handleJoinTable = (table) => {
    if (!player) return;
    
    joinTable(table.id, player.id, Math.min(player.bankroll, table.maxBuyIn));
    navigate(`/play/${table.id}`);
  };

  const handleDisconnect = () => {
    disconnect();
    navigate('/');
  };

  const formatChips = (amount) => {
    return amount?.toLocaleString() || '0';
  };

  return (
    <PageWrapper>
      <Header>
        <Logo>GOLDENMANE</Logo>
        <PlayerInfo>
          <WalletBadge>
            <span className="dot"></span>
            <span>{getShortAddress(address)}</span>
          </WalletBadge>
          {chainName && <ChainBadge>{chainName}</ChainBadge>}
          <ChipsDisplay>
            <ChipIcon />
            <span>{formatChips(player?.bankroll || chips)}</span>
          </ChipsDisplay>
          <DisconnectButton onClick={handleDisconnect}>
            Disconnect
          </DisconnectButton>
        </PlayerInfo>
      </Header>

      <Content>
        <Web3Info>
          <Web3Label>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
            </svg>
            Wallet: <strong>{address}</strong>
          </Web3Label>
          {balance && (
            <Web3Label>
              Balance: <strong>{parseFloat(balance).toFixed(4)} ETH</strong>
            </Web3Label>
          )}
          <Web3Label>
            Network: <strong>{chainName}</strong>
          </Web3Label>
        </Web3Info>

        <SectionTitle>Available Tables</SectionTitle>

        {tables && tables.length > 0 ? (
          <TablesGrid>
            {tables.map((table) => (
              <TableCard key={table.id} onClick={() => handleJoinTable(table)}>
                <TableHeader>
                  <TableName>{table.name}</TableName>
                  <TableStatus active={table.playerCount > 0}>
                    {table.playerCount > 0 ? 'Active' : 'Empty'}
                  </TableStatus>
                </TableHeader>

                <TableInfo>
                  <InfoItem>
                    <label>Blinds</label>
                    <span>{formatChips(table.minBet)} / {formatChips(table.bigBlind)}</span>
                  </InfoItem>
                  <InfoItem>
                    <label>Buy-in</label>
                    <span>{formatChips(table.minBuyIn)} - {formatChips(table.maxBuyIn)}</span>
                  </InfoItem>
                </TableInfo>

                <PlayerCount>
                  <Seats>
                    {[...Array(table.maxPlayers)].map((_, i) => (
                      <SeatDot key={i} filled={i < table.playerCount} />
                    ))}
                  </Seats>
                  <span>{table.playerCount} / {table.maxPlayers} players</span>
                </PlayerCount>

                <JoinButton 
                  disabled={table.playerCount >= table.maxPlayers}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleJoinTable(table);
                  }}
                >
                  {table.playerCount >= table.maxPlayers ? 'Table Full' : 'Join Table'}
                </JoinButton>
              </TableCard>
            ))}
          </TablesGrid>
        ) : (
          <NoTables>
            <p>No tables available. Please wait...</p>
          </NoTables>
        )}
      </Content>
    </PageWrapper>
  );
}

export default Lobby;
