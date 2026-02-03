import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { ethers } from 'ethers';

const Web3Context = createContext(null);

const SUPPORTED_CHAINS = {
  1: { name: 'Ethereum Mainnet', currency: 'ETH' },
  5: { name: 'Goerli Testnet', currency: 'ETH' },
  11155111: { name: 'Sepolia Testnet', currency: 'ETH' },
  137: { name: 'Polygon Mainnet', currency: 'MATIC' },
  80001: { name: 'Polygon Mumbai', currency: 'MATIC' },
  56: { name: 'BNB Smart Chain', currency: 'BNB' },
  97: { name: 'BNB Testnet', currency: 'BNB' },
  42161: { name: 'Arbitrum One', currency: 'ETH' },
  10: { name: 'Optimism', currency: 'ETH' },
  8453: { name: 'Base', currency: 'ETH' },
};

export function Web3Provider({ children }) {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [address, setAddress] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [balance, setBalance] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [isMetaMaskInstalled, setIsMetaMaskInstalled] = useState(false);

  useEffect(() => {
    setIsMetaMaskInstalled(typeof window !== 'undefined' && typeof window.ethereum !== 'undefined');
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
      window.ethereum.on('disconnect', handleDisconnect);

      checkConnection();

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
        window.ethereum.removeListener('disconnect', handleDisconnect);
      };
    }
  }, []);

  const checkConnection = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          await setupProvider(accounts[0]);
        }
      } catch (err) {
        console.error('Error checking connection:', err);
      }
    }
  };

  const setupProvider = async (account) => {
    try {
      const ethersProvider = new ethers.BrowserProvider(window.ethereum);
      const ethersSigner = await ethersProvider.getSigner();
      const network = await ethersProvider.getNetwork();
      const bal = await ethersProvider.getBalance(account);

      setProvider(ethersProvider);
      setSigner(ethersSigner);
      setAddress(account);
      setChainId(Number(network.chainId));
      setBalance(ethers.formatEther(bal));
      setError(null);
    } catch (err) {
      console.error('Error setting up provider:', err);
      setError(err.message);
    }
  };

  const handleAccountsChanged = async (accounts) => {
    if (accounts.length === 0) {
      disconnect();
    } else {
      await setupProvider(accounts[0]);
    }
  };

  const handleChainChanged = () => {
    window.location.reload();
  };

  const handleDisconnect = () => {
    disconnect();
  };

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setError('Please install MetaMask or another Web3 wallet');
      return null;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length > 0) {
        await setupProvider(accounts[0]);
        return accounts[0];
      }
    } catch (err) {
      if (err.code === 4001) {
        setError('Connection rejected. Please approve the connection request.');
      } else {
        setError(err.message || 'Failed to connect wallet');
      }
      console.error('Connection error:', err);
    } finally {
      setIsConnecting(false);
    }

    return null;
  }, []);

  const disconnect = useCallback(() => {
    setProvider(null);
    setSigner(null);
    setAddress(null);
    setChainId(null);
    setBalance(null);
    setError(null);
  }, []);

  const signMessage = useCallback(async (message) => {
    if (!signer) {
      throw new Error('Wallet not connected');
    }

    try {
      const signature = await signer.signMessage(message);
      return signature;
    } catch (err) {
      if (err.code === 4001) {
        throw new Error('Signature rejected by user');
      }
      throw err;
    }
  }, [signer]);

  const verifySignature = useCallback((message, signature, expectedAddress) => {
    try {
      const recoveredAddress = ethers.verifyMessage(message, signature);
      return recoveredAddress.toLowerCase() === expectedAddress.toLowerCase();
    } catch (err) {
      console.error('Verification error:', err);
      return false;
    }
  }, []);

  const switchChain = useCallback(async (targetChainId) => {
    if (!window.ethereum) return false;

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${targetChainId.toString(16)}` }],
      });
      return true;
    } catch (err) {
      if (err.code === 4902) {
        setError('This network is not added to your wallet');
      } else {
        setError(err.message || 'Failed to switch network');
      }
      return false;
    }
  }, []);

  const getShortAddress = useCallback((addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  }, []);

  const value = {
    provider,
    signer,
    address,
    chainId,
    balance,
    isConnecting,
    isConnected: !!address,
    error,
    isMetaMaskInstalled,
    chainName: chainId ? SUPPORTED_CHAINS[chainId]?.name || `Chain ${chainId}` : null,
    connect,
    disconnect,
    signMessage,
    verifySignature,
    switchChain,
    getShortAddress,
  };

  return (
    <Web3Context.Provider value={value}>
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  const context = useContext(Web3Context);
  if (context === null) {
    throw new Error('useWeb3 must be used within Web3Provider');
  }
  return context;
}
