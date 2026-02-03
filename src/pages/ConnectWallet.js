import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { useWebSocket, SOCKET_EVENTS } from '../context/WebSocketContext';
import { useGlobalActions, useGlobalState } from '../context/GlobalContext';
import { useWeb3 } from '../context/Web3Context';

const PageWrapper = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors.backgroundGradient};
  padding: 20px;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: 
      radial-gradient(circle at 30% 20%, rgba(212, 175, 55, 0.08) 0%, transparent 40%),
      radial-gradient(circle at 70% 80%, rgba(212, 175, 55, 0.08) 0%, transparent 40%);
    animation: float 20s infinite ease-in-out;
    pointer-events: none;
  }

  @keyframes float {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(-20px, -20px); }
  }
`;

const Logo = styled.div`
  text-align: center;
  margin-bottom: 40px;
  animation: fadeIn 0.8s ease;

  h1 {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 3.5rem;
    background: linear-gradient(135deg, ${({ theme }) => theme.colors.primaryDark}, ${({ theme }) => theme.colors.primary}, ${({ theme }) => theme.colors.primaryLight});
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    text-shadow: none;
    letter-spacing: 4px;
    margin-bottom: 10px;

    @media (max-width: 768px) {
      font-size: 2.2rem;
    }
  }

  p {
    font-size: 0.9rem;
    color: ${({ theme }) => theme.colors.textSecondary};
    letter-spacing: 6px;
    text-transform: uppercase;
  }
`;

const Card = styled.div`
  background: ${({ theme }) => theme.colors.glass};
  backdrop-filter: blur(20px);
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 20px;
  padding: 40px;
  width: 100%;
  max-width: 420px;
  box-shadow: ${({ theme }) => theme.shadows.xl}, ${({ theme }) => theme.shadows.glow};
  animation: slideUp 0.6s ease;

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const Title = styled.h2`
  font-size: 1.5rem;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 24px;
  text-align: center;
`;

const Web3Badge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: linear-gradient(135deg, #627eea, #3b5998);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 600;
  color: white;
  margin-bottom: 20px;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const ConnectedInfo = styled.div`
  background: rgba(39, 174, 96, 0.1);
  border: 1px solid rgba(39, 174, 96, 0.3);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
  text-align: center;
`;

const WalletAddress = styled.div`
  font-family: monospace;
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: 8px;
  word-break: break-all;
`;

const ChainInfo = styled.div`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const BalanceInfo = styled.div`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.success};
  margin-top: 8px;
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
`;

const Button = styled.button`
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primaryDark}, ${({ theme }) => theme.colors.primary}, ${({ theme }) => theme.colors.primaryLight});
  color: ${({ theme }) => theme.colors.secondary};
  border: none;
  padding: 16px 32px;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 600;
  font-size: 1.1rem;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 2px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;

  &:hover:not(:disabled) {
    transform: translateY(-3px);
    box-shadow: ${({ theme }) => theme.shadows.glowStrong};
  }

  &:active:not(:disabled) {
    transform: translateY(-1px);
  }

  &:disabled {
    background: ${({ theme }) => theme.colors.secondaryLight};
    color: ${({ theme }) => theme.colors.textMuted};
    cursor: not-allowed;
    animation: ${pulse} 1.5s infinite;
  }
`;

const MetaMaskButton = styled(Button)`
  background: linear-gradient(135deg, #e2761b, #f5841f);
  margin-bottom: 12px;
`;

const PlayButton = styled(Button)`
  background: linear-gradient(135deg, #1e8449, #27ae60, #2ecc71);
`;

const DisconnectButton = styled.button`
  background: transparent;
  border: 1px solid ${({ theme }) => theme.colors.danger};
  color: ${({ theme }) => theme.colors.danger};
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 12px;

  &:hover {
    background: ${({ theme }) => theme.colors.danger};
    color: white;
  }
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  margin: 20px 0;
  
  &::before, &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${({ theme }) => theme.colors.border};
  }

  span {
    color: ${({ theme }) => theme.colors.textMuted};
    font-size: 0.85rem;
  }
`;

const Error = styled.p`
  color: ${({ theme }) => theme.colors.danger};
  font-size: 0.875rem;
  text-align: center;
  padding: 10px;
  background: rgba(231, 76, 60, 0.1);
  border-radius: 8px;
  margin-bottom: 16px;
`;

const InstallPrompt = styled.div`
  text-align: center;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  margin-bottom: 20px;

  p {
    color: ${({ theme }) => theme.colors.textSecondary};
    margin-bottom: 12px;
  }

  a {
    color: ${({ theme }) => theme.colors.primary};
    text-decoration: none;
    font-weight: 600;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

const Footer = styled.div`
  text-align: center;
  margin-top: 30px;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 0.8rem;

  a {
    color: ${({ theme }) => theme.colors.primary};
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

const WalletIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
  </svg>
);

const MetaMaskIcon = () => (
  <svg width="24" height="24" viewBox="0 0 35 33" fill="none">
    <path d="M32.9582 1L19.8241 10.7183L22.2665 4.99099L32.9582 1Z" fill="#E17726" stroke="#E17726" strokeWidth="0.25"/>
    <path d="M2.66296 1L15.6886 10.809L13.3541 4.99098L2.66296 1Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
    <path d="M28.2295 23.5334L24.7346 28.872L32.2175 30.9323L34.3611 23.6501L28.2295 23.5334Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
    <path d="M1.27271 23.6501L3.40355 30.9323L10.8737 28.872L7.39154 23.5334L1.27271 23.6501Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
    <path d="M10.4706 14.5149L8.39209 17.6507L15.7929 17.9883L15.5765 9.97803L10.4706 14.5149Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
    <path d="M25.1505 14.5149L19.9678 9.88721L19.8242 17.9883L27.2122 17.6507L25.1505 14.5149Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
    <path d="M10.8737 28.872L15.3907 26.6948L11.4768 23.7012L10.8737 28.872Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
    <path d="M20.2305 26.6948L24.7346 28.872L24.1443 23.7012L20.2305 26.6948Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
  </svg>
);

function ConnectWallet() {
  const navigate = useNavigate();
  const { connect: connectSocket, emit, isConnected: isSocketConnected } = useWebSocket();
  const { setWallet } = useGlobalActions();
  const { player } = useGlobalState();
  const { 
    address, 
    isConnected: isWalletConnected, 
    isConnecting, 
    error: web3Error, 
    connect: connectWallet, 
    disconnect: disconnectWallet,
    signMessage,
    chainName,
    balance,
    getShortAddress,
    isMetaMaskInstalled 
  } = useWeb3();
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (player && isSocketConnected && isWalletConnected) {
      navigate('/lobby');
    }
  }, [player, isSocketConnected, isWalletConnected, navigate]);

  useEffect(() => {
    if (web3Error) {
      setError(web3Error);
    }
  }, [web3Error]);

  const handleConnectWallet = async () => {
    setError('');
    const connectedAddress = await connectWallet();
    if (connectedAddress) {
      setError('');
    }
  };

  const handleEnterGame = async () => {
    if (!address) {
      setError('Please connect your wallet first');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const timestamp = Date.now();
      const message = `Sign this message to authenticate with GoldenMane Poker.\n\nWallet: ${address}\nTimestamp: ${timestamp}`;
      
      const signature = await signMessage(message);
      
      connectSocket();
      
      setTimeout(() => {
        emit(SOCKET_EVENTS.CS_FETCH_LOBBY_INFO, {
          walletAddress: address,
          username: getShortAddress(address),
          gameId: 'goldenmane-1',
          signature,
          timestamp,
        });
        
        setWallet(address, getShortAddress(address));
        navigate('/lobby');
      }, 500);
    } catch (err) {
      setError(err.message || 'Failed to sign message. Please try again.');
      setIsLoading(false);
    }
  };

  const handleDisconnect = () => {
    disconnectWallet();
    setError('');
  };

  return (
    <PageWrapper>
      <Logo>
        <h1>GOLDENMANE</h1>
        <p>by GoldenManeLabs</p>
      </Logo>

      <Card>
        <div style={{ textAlign: 'center' }}>
          <Web3Badge>
            <WalletIcon />
            Web3 Enabled
          </Web3Badge>
        </div>

        <Title>Connect Your Wallet</Title>
        
        {error && <Error>{error}</Error>}

        {!isMetaMaskInstalled ? (
          <InstallPrompt>
            <p>MetaMask is not installed</p>
            <a href="https://metamask.io/download/" target="_blank" rel="noopener noreferrer">
              Install MetaMask
            </a>
          </InstallPrompt>
        ) : isWalletConnected ? (
          <>
            <ConnectedInfo>
              <WalletAddress>{getShortAddress(address)}</WalletAddress>
              <ChainInfo>
                <span style={{ 
                  width: '8px', 
                  height: '8px', 
                  background: '#27ae60', 
                  borderRadius: '50%',
                  display: 'inline-block'
                }}></span>
                {chainName}
              </ChainInfo>
              {balance && (
                <BalanceInfo>
                  Balance: {parseFloat(balance).toFixed(4)} ETH
                </BalanceInfo>
              )}
            </ConnectedInfo>

            <PlayButton onClick={handleEnterGame} disabled={isLoading}>
              {isLoading ? 'Signing...' : 'Sign & Enter Game'}
            </PlayButton>

            <DisconnectButton onClick={handleDisconnect}>
              Disconnect Wallet
            </DisconnectButton>
          </>
        ) : (
          <>
            <MetaMaskButton onClick={handleConnectWallet} disabled={isConnecting}>
              <MetaMaskIcon />
              {isConnecting ? 'Connecting...' : 'Connect MetaMask'}
            </MetaMaskButton>

            <Divider>
              <span>Supported Wallets</span>
            </Divider>

            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              gap: '20px',
              color: '#888',
              fontSize: '0.8rem'
            }}>
              <span>MetaMask</span>
              <span>Coinbase</span>
              <span>Trust</span>
            </div>
          </>
        )}
      </Card>

      <Footer>
        GoldenManeLabs Poker - Web3 Texas Hold'em
        <br />
        Contact: <a href="mailto:admin@goldenmanelabs.com">admin@goldenmanelabs.com</a>
      </Footer>
    </PageWrapper>
  );
}

export default ConnectWallet;
