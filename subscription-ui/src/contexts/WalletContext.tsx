import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export type WalletStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface WalletState {
  status: WalletStatus;
  address: string | null;
  balance: bigint;
  error: string | null;
}

export interface WalletContextValue {
  wallet: WalletState;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const WalletContext = createContext<WalletContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function WalletProvider({ children }: { children: ReactNode }) {
  const [wallet, setWallet] = useState<WalletState>({
    status: 'disconnected',
    address: null,
    balance: 0n,
    error: null,
  });

  const connectWallet = useCallback(async () => {
    setWallet((prev) => ({ ...prev, status: 'connecting', error: null }));

    try {
      // Attempt to connect to Midnight Lace wallet extension
      // The Lace wallet injects itself at window.midnight
      const midnight = (window as any).midnight;

      if (!midnight) {
        throw new Error(
          'Midnight Lace Wallet not detected. Please install the Lace wallet browser extension and enable the Midnight network.'
        );
      }

      // Request wallet connection
      const api = await midnight.enable();
      const addresses = await api.getUsedAddresses();
      const address = addresses[0] ?? null;

      // Get balance
      let balance = 0n;
      try {
        const balanceResult = await api.getBalance();
        balance = BigInt(balanceResult?.tDUST ?? 0);
      } catch {
        // Balance may not be available on all wallet versions
      }

      setWallet({
        status: 'connected',
        address,
        balance,
        error: null,
      });
    } catch (err: any) {
      setWallet((prev) => ({
        ...prev,
        status: 'error',
        error: err?.message ?? 'Failed to connect wallet',
      }));
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    setWallet({
      status: 'disconnected',
      address: null,
      balance: 0n,
      error: null,
    });
  }, []);

  return (
    <WalletContext.Provider value={{ wallet, connectWallet, disconnectWallet }}>
      {children}
    </WalletContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used inside <WalletProvider>');
  return ctx;
}
