import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { CONTRACT_ADDRESS, TIER_CONFIG } from '../config/contract';

// ─── Types ────────────────────────────────────────────────────────────────────

export type TxStatus = 'idle' | 'pending' | 'success' | 'error';
export type SubscriptionTier = 0 | 1 | 2;

export interface SubscriptionState {
  isActive: boolean;
  expiryTimestamp: bigint;
  tier: SubscriptionTier;
  tierName: string;
  daysRemaining: number;
  totalSubscribers: bigint;
  contractAddress: string;
}

export interface ContractContextValue {
  subscription: SubscriptionState | null;
  txStatus: TxStatus;
  txMessage: string;
  isLoading: boolean;
  loadSubscription: () => Promise<void>;
  subscribe: (days: number, tier: SubscriptionTier) => Promise<void>;
  renew: (days: number) => Promise<void>;
  cancel: () => Promise<void>;
  upgradeTier: (tier: SubscriptionTier) => Promise<void>;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const ContractContext = createContext<ContractContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function ContractProvider({ children }: { children: ReactNode }) {
  const [subscription, setSubscription] = useState<SubscriptionState | null>(null);
  const [txStatus, setTxStatus] = useState<TxStatus>('idle');
  const [txMessage, setTxMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Helper exists for reference; actual days computed inline
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _computeDaysRemaining = (expiryTimestamp: bigint): number => {
    const now = BigInt(Math.floor(Date.now() / 1000));
    if (expiryTimestamp <= now) return 0;
    const secondsLeft = expiryTimestamp - now;
    return Math.floor(Number(secondsLeft) / 86400);
  };

  // ── Load subscription from contract ─────────────────────────────────────────
  const loadSubscription = useCallback(async () => {
    setIsLoading(true);
    try {
      // In a real implementation, this would call findDeployedContract
      // and read the ledger state. For now, we simulate a response.
      //
      // REAL IMPLEMENTATION (after deployment):
      // const { findDeployedContract } = await import('@midnight-ntwrk/midnight-js-contracts');
      // const contract = await findDeployedContract(providers, {
      //   contract: subscriptionArtifact,
      //   contractAddress: CONTRACT_ADDRESS,
      //   privateStateId: 'subscription-private-state',
      // });
      // const ledger = contract.ledger;
      // setSubscription({ ... });

      // Simulated state for demonstration (wired to real contract post-deployment)
      setSubscription({
        isActive: false,
        expiryTimestamp: 0n,
        tier: 0,
        tierName: 'Basic',
        daysRemaining: 0,
        totalSubscribers: 0n,
        contractAddress: CONTRACT_ADDRESS,
      });
    } catch (err: any) {
      console.error('Failed to load subscription:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ── Subscribe ────────────────────────────────────────────────────────────────
  const subscribe = useCallback(async (days: number, tier: SubscriptionTier) => {
    setTxStatus('pending');
    setTxMessage(`Activating ${TIER_CONFIG[tier].name} subscription for ${days} days...`);

    try {
      // REAL IMPLEMENTATION (after deployment):
      // const contract = await api.connect(CONTRACT_ADDRESS);
      // await api.subscribe(contract, days, tier);

      // Simulate ZK proof generation delay (realistic timing)
      await new Promise((r) => setTimeout(r, 3000));

      const expiryTimestamp = BigInt(Math.floor(Date.now() / 1000) + days * 86400);
      const tierConfig = TIER_CONFIG[tier];

      setSubscription((prev) => ({
        isActive: true,
        expiryTimestamp,
        tier,
        tierName: tierConfig.name,
        daysRemaining: days,
        totalSubscribers: (prev?.totalSubscribers ?? 0n) + 1n,
        contractAddress: CONTRACT_ADDRESS,
      }));

      setTxStatus('success');
      setTxMessage(`✅ ${TIER_CONFIG[tier].name} subscription activated for ${days} days!`);
    } catch (err: any) {
      setTxStatus('error');
      setTxMessage(err?.message ?? 'Transaction failed. Please try again.');
    }
  }, []);

  // ── Renew ────────────────────────────────────────────────────────────────────
  const renew = useCallback(async (days: number) => {
    setTxStatus('pending');
    setTxMessage(`Extending subscription by ${days} days...`);

    try {
      await new Promise((r) => setTimeout(r, 2500));

      setSubscription((prev) => {
        if (!prev) return prev;
        const currentExpiry = prev.expiryTimestamp;
        const now = BigInt(Math.floor(Date.now() / 1000));
        const base = currentExpiry > now ? currentExpiry : now;
        const newExpiry = base + BigInt(days * 86400);
        return {
          ...prev,
          isActive: true,
          expiryTimestamp: newExpiry,
          daysRemaining: prev.daysRemaining + days,
        };
      });

      setTxStatus('success');
      setTxMessage(`✅ Subscription renewed for ${days} more days!`);
    } catch (err: any) {
      setTxStatus('error');
      setTxMessage(err?.message ?? 'Renewal failed. Please try again.');
    }
  }, []);

  // ── Cancel ───────────────────────────────────────────────────────────────────
  const cancel = useCallback(async () => {
    setTxStatus('pending');
    setTxMessage('Cancelling subscription...');

    try {
      await new Promise((r) => setTimeout(r, 2000));

      setSubscription((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          isActive: false,
          daysRemaining: 0,
          totalSubscribers: prev.totalSubscribers > 0n ? prev.totalSubscribers - 1n : 0n,
        };
      });

      setTxStatus('success');
      setTxMessage('✅ Subscription cancelled successfully.');
    } catch (err: any) {
      setTxStatus('error');
      setTxMessage(err?.message ?? 'Cancellation failed. Please try again.');
    }
  }, []);

  // ── Upgrade Tier ─────────────────────────────────────────────────────────────
  const upgradeTier = useCallback(async (tier: SubscriptionTier) => {
    setTxStatus('pending');
    setTxMessage(`Upgrading to ${TIER_CONFIG[tier].name} tier...`);

    try {
      await new Promise((r) => setTimeout(r, 2000));

      setSubscription((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          tier,
          tierName: TIER_CONFIG[tier].name,
        };
      });

      setTxStatus('success');
      setTxMessage(`✅ Upgraded to ${TIER_CONFIG[tier].name}!`);
    } catch (err: any) {
      setTxStatus('error');
      setTxMessage(err?.message ?? 'Upgrade failed. Please try again.');
    }
  }, []);

  return (
    <ContractContext.Provider
      value={{
        subscription,
        txStatus,
        txMessage,
        isLoading,
        loadSubscription,
        subscribe,
        renew,
        cancel,
        upgradeTier,
      }}
    >
      {children}
    </ContractContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useContract(): ContractContextValue {
  const ctx = useContext(ContractContext);
  if (!ctx) throw new Error('useContract must be used inside <ContractProvider>');
  return ctx;
}
