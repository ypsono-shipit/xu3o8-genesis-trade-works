import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

declare global {
  interface Window {
    ethereum?: any;
  }
}

interface WalletState {
  address: string | null;
  chainId: number | null;
  isConnecting: boolean;
  error: string | null;
}

interface WalletContextType extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => void;
  isConnected: boolean;
  isArbitrum: boolean;
  switchToArbitrum: () => Promise<void>;
}

const ARBITRUM_CHAIN_ID = 42161;

const WalletContext = createContext<WalletContextType | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WalletState>({
    address: null,
    chainId: null,
    isConnecting: false,
    error: null,
  });

  const updateAccount = useCallback(async () => {
    if (!window.ethereum) return;
    const accounts: string[] = await window.ethereum.request({ method: 'eth_accounts' });
    const chainIdHex: string = await window.ethereum.request({ method: 'eth_chainId' });
    setState(s => ({
      ...s,
      address: accounts[0] ?? null,
      chainId: parseInt(chainIdHex, 16),
    }));
  }, []);

  useEffect(() => {
    updateAccount();
    if (!window.ethereum) return;
    window.ethereum.on('accountsChanged', updateAccount);
    window.ethereum.on('chainChanged', updateAccount);
    return () => {
      window.ethereum?.removeListener('accountsChanged', updateAccount);
      window.ethereum?.removeListener('chainChanged', updateAccount);
    };
  }, [updateAccount]);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setState(s => ({ ...s, error: 'No wallet detected. Install MetaMask.' }));
      return;
    }
    setState(s => ({ ...s, isConnecting: true, error: null }));
    try {
      const accounts: string[] = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const chainIdHex: string = await window.ethereum.request({ method: 'eth_chainId' });
      setState(s => ({
        ...s,
        address: accounts[0],
        chainId: parseInt(chainIdHex, 16),
        isConnecting: false,
      }));
    } catch (e: any) {
      setState(s => ({ ...s, isConnecting: false, error: e.message ?? 'Connection failed' }));
    }
  }, []);

  const disconnect = useCallback(() => {
    setState({ address: null, chainId: null, isConnecting: false, error: null });
  }, []);

  const switchToArbitrum = useCallback(async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0xa4b1' }], // 42161 hex
      });
    } catch (e: any) {
      // Chain not added yet — add it
      if (e.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: '0xa4b1',
            chainName: 'Arbitrum One',
            nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
            rpcUrls: ['https://arb1.arbitrum.io/rpc'],
            blockExplorerUrls: ['https://arbiscan.io'],
          }],
        });
      }
    }
  }, []);

  return (
    <WalletContext.Provider value={{
      ...state,
      connect,
      disconnect,
      isConnected: !!state.address,
      isArbitrum: state.chainId === ARBITRUM_CHAIN_ID,
      switchToArbitrum,
    }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used inside WalletProvider');
  return ctx;
}
