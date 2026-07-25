import React, { useEffect, useState } from 'react';
import './index.css';
import './App.css';
import { WalletProvider, useWallet } from './contexts/WalletContext';
import { ContractProvider, useContract, SubscriptionTier } from './contexts/ContractContext';
import { TIER_CONFIG, CONTRACT_ADDRESS } from './config/contract';

// ─── Navbar ───────────────────────────────────────────────────────────────────

function Navbar() {
  const { wallet, connectWallet, disconnectWallet } = useWallet();

  const truncate = (addr: string | null) =>
    addr ? `${addr.slice(0, 6)}\u2026${addr.slice(-4)}` : '';

  return (
    <nav className="navbar">
      <div className="container navbar__inner">
        <a href="/" className="navbar__logo">
          <div className="navbar__logo-icon">🔐</div>
          <span className="navbar__logo-text">
            Sub<span>Zero</span>
          </span>
        </a>

        <div className="navbar__actions">
          <div className="navbar__network-badge">
            <div className="navbar__network-dot" />
            Midnight Preprod
          </div>

          {wallet.status === 'connected' ? (
            <>
              <span className="wallet-address">{truncate(wallet.address ?? '')}</span>
              <button
                id="btn-disconnect-wallet"
                className="btn btn-outline btn-sm"
                onClick={disconnectWallet}
              >
                Disconnect
              </button>
            </>
          ) : (
            <button
              id="btn-connect-wallet"
              className="btn btn-gradient btn-sm"
              onClick={connectWallet}
              disabled={wallet.status === 'connecting'}
            >
              {wallet.status === 'connecting' ? (
                <>
                  <span className="spinner" style={{ width: 14, height: 14 }} />
                  Connecting…
                </>
              ) : (
                '🔗 Connect Lace Wallet'
              )}
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

// ─── Hero ──────────────────────────────────────────────────────────────────────

function Hero({ totalSubscribers }: { totalSubscribers: bigint }) {
  return (
    <section className="hero">
      <div className="container">
        <div className="hero__badge">
          <span>🌙</span>
          <span>Powered by Midnight Network · Zero-Knowledge Privacy</span>
        </div>

        <h1 className="hero__title">
          Subscribe with{' '}
          <span className="gradient-text">complete privacy</span>
        </h1>

        <p className="hero__subtitle">
          Manage your subscriptions on-chain — your identity and payment details
          stay private forever. Only you can prove you're subscribed.
        </p>

        <div className="hero__stats">
          <div className="hero__stat">
            <div className="hero__stat-value">{totalSubscribers.toString()}</div>
            <div className="hero__stat-label">Active Subscribers</div>
          </div>
          <div className="hero__divider" />
          <div className="hero__stat">
            <div className="hero__stat-value">100%</div>
            <div className="hero__stat-label">Privacy Preserved</div>
          </div>
          <div className="hero__divider" />
          <div className="hero__stat">
            <div className="hero__stat-value">ZK</div>
            <div className="hero__stat-label">Proof-Based</div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Tier Cards ────────────────────────────────────────────────────────────────

function TierCards({
  selectedTier,
  onSelect,
}: {
  selectedTier: SubscriptionTier;
  onSelect: (t: SubscriptionTier) => void;
}) {
  const tierEntries = [
    { tier: 0 as SubscriptionTier, emoji: '⚡', popular: false },
    { tier: 1 as SubscriptionTier, emoji: '🚀', popular: true },
    { tier: 2 as SubscriptionTier, emoji: '🏆', popular: false },
  ];

  return (
    <section className="tiers">
      <div className="container">
        <div className="tiers__header">
          <h2 className="tiers__title">
            Choose your <span className="gradient-text">plan</span>
          </h2>
          <p className="tiers__subtitle">
            All plans include zero-knowledge privacy — no one knows you subscribed
          </p>
        </div>

        <div className="tiers__grid">
          {tierEntries.map(({ tier, emoji, popular }) => {
            const config = TIER_CONFIG[tier];
            const color = ['#6366f1', '#ec4899', '#f59e0b'][tier];
            const glow = [
              'rgba(99,102,241,0.3)',
              'rgba(236,72,153,0.3)',
              'rgba(245,158,11,0.3)',
            ][tier];

            return (
              <div
                key={tier}
                id={`tier-card-${tier}`}
                className={`tier-card${selectedTier === tier ? ' selected' : ''}`}
                style={
                  {
                    '--tier-color': color,
                    '--tier-gradient': config.gradient,
                    '--tier-glow': glow,
                  } as React.CSSProperties
                }
                onClick={() => onSelect(tier)}
              >
                {popular && (
                  <div className="tier-card__badge" style={{ background: config.gradient }}>
                    Most Popular
                  </div>
                )}

                <div className="tier-card__icon">{emoji}</div>
                <div className="tier-card__name">{config.name}</div>

                <div className="tier-card__price">
                  <div className="tier-card__price-value">
                    {config.pricePerDay.toString()} tDUST
                  </div>
                  <div className="tier-card__price-period">per day</div>
                </div>

                <ul className="tier-card__features">
                  {config.features.map((f) => (
                    <li key={f} className="tier-card__feature">
                      <div
                        className="tier-card__feature-check"
                        style={{ background: config.gradient }}
                      >
                        ✓
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  id={`btn-select-tier-${tier}`}
                  className="btn btn-outline"
                  style={{
                    width: '100%',
                    borderColor: selectedTier === tier ? color : undefined,
                    color: selectedTier === tier ? color : undefined,
                  }}
                >
                  {selectedTier === tier ? '✓ Selected' : 'Select Plan'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── Duration Selector ─────────────────────────────────────────────────────────

const DURATIONS = [7, 30, 90, 180, 365];

function DurationSelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (d: number) => void;
}) {
  return (
    <div>
      <div className="section-label">Duration</div>
      <div className="duration-selector" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
        {DURATIONS.map((d) => (
          <button
            key={d}
            id={`btn-duration-${d}`}
            className={`duration-btn${value === d ? ' active' : ''}`}
            onClick={() => onChange(d)}
          >
            {d}d
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Transaction Toast ──────────────────────────────────────────────────────────

function TxToast() {
  const { txStatus, txMessage } = useContract();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (txStatus !== 'idle') {
      setVisible(true);
      if (txStatus === 'success' || txStatus === 'error') {
        const t = setTimeout(() => setVisible(false), 5000);
        return () => clearTimeout(t);
      }
    }
  }, [txStatus, txMessage]);

  if (!visible || txStatus === 'idle') return null;

  const icons: Record<string, string> = {
    pending: '⏳',
    success: '✅',
    error: '❌',
  };

  return (
    <div id="tx-toast" className={`tx-toast tx-toast--${txStatus}`}>
      <span style={{ fontSize: '1.2rem' }}>{icons[txStatus]}</span>
      <div>
        <div className="tx-toast__message">{txMessage}</div>
        {txStatus === 'pending' && (
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
            Generating zero-knowledge proof…
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Privacy Shield ─────────────────────────────────────────────────────────────

function PrivacyShield() {
  return (
    <div className="privacy-shield">
      <div className="privacy-shield__title">
        <span>🛡️</span>
        <span>Privacy Guarantees</span>
      </div>
      <div className="privacy-shield__items">
        {[
          { icon: '🔒', text: 'Your identity is never revealed on-chain' },
          { icon: '💳', text: 'Payment details stay completely private' },
          { icon: '🔑', text: 'Only you can prove your subscription is active' },
          { icon: '🧮', text: 'ZK proofs verify without revealing data' },
        ].map((item) => (
          <div key={item.text} className="privacy-shield__item">
            <span className="privacy-shield__icon">{item.icon}</span>
            <span>{item.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Status Card ──────────────────────────────────────────────────────────────

function StatusCard() {
  const { subscription, loadSubscription } = useContract();

  useEffect(() => {
    loadSubscription();
  }, []);

  const formatExpiry = (ts: bigint) => {
    if (ts === 0n) return 'N/A';
    return new Date(Number(ts) * 1000).toLocaleDateString();
  };

  return (
    <div className="status-card">
      <div className="status-card__header">
        <span className="status-card__title">📊 Your Subscription</span>
        {subscription?.isActive ? (
          <span className="badge badge-active">● Active</span>
        ) : (
          <span className="badge badge-inactive">○ Inactive</span>
        )}
      </div>

      <div className="status-card__body">
        <div className="status-row">
          <span className="status-row__label">Status</span>
          <span
            className="status-row__value"
            style={{ color: subscription?.isActive ? 'var(--color-success)' : 'var(--color-text-muted)' }}
          >
            {subscription?.isActive ? 'Active' : 'No Active Subscription'}
          </span>
        </div>

        {subscription?.isActive && (
          <>
            <div className="status-row">
              <span className="status-row__label">Plan</span>
              <span className="status-row__value">{subscription.tierName}</span>
            </div>
            <div className="status-row">
              <span className="status-row__label">Days Remaining</span>
              <span
                className="status-row__value"
                style={{ color: subscription.daysRemaining < 7 ? 'var(--color-warning)' : 'inherit' }}
              >
                {subscription.daysRemaining} days
              </span>
            </div>
            <div className="status-row">
              <span className="status-row__label">Expires</span>
              <span className="status-row__value">{formatExpiry(subscription.expiryTimestamp)}</span>
            </div>
          </>
        )}

        <div className="status-row">
          <span className="status-row__label">Contract</span>
          <span
            className="status-row__value"
            style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}
          >
            {(CONTRACT_ADDRESS as string) === '<YOUR_DEPLOYED_CONTRACT_ADDRESS>'
              ? 'Not deployed yet'
              : `${(CONTRACT_ADDRESS as string).slice(0, 10)}\u2026`}
          </span>
        </div>

        <div className="status-row">
          <span className="status-row__label">Total Subscribers</span>
          <span className="status-row__value">{subscription?.totalSubscribers?.toString() ?? '0'}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Action Panel ─────────────────────────────────────────────────────────────

function ActionPanel({
  selectedTier,
  duration,
  onDurationChange,
}: {
  selectedTier: SubscriptionTier;
  duration: number;
  onDurationChange: (d: number) => void;
}) {
  const { wallet } = useWallet();
  const { subscription, subscribe, renew, cancel, upgradeTier, txStatus } = useContract();
  const isConnected = wallet.status === 'connected';
  const isPending = txStatus === 'pending';

  const config = TIER_CONFIG[selectedTier];
  const totalCost = config.pricePerDay * BigInt(duration);

  return (
    <div className="action-panel">
      <div className="action-panel__title">⚡ Take Action</div>

      <DurationSelector value={duration} onChange={onDurationChange} />

      <div className="status-row" style={{ marginTop: 0 }}>
        <span className="status-row__label">Estimated Cost</span>
        <span className="status-row__value gradient-text">
          {totalCost.toString()} tDUST
        </span>
      </div>

      {!subscription?.isActive ? (
        <button
          id="btn-subscribe"
          className="btn btn-gradient"
          style={{ width: '100%' }}
          disabled={!isConnected || isPending}
          onClick={() => subscribe(duration, selectedTier)}
        >
          {isPending ? (
            <>
              <span className="spinner" />
              Processing…
            </>
          ) : isConnected ? (
            `Subscribe to ${config.name}`
          ) : (
            'Connect Wallet First'
          )}
        </button>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <button
            id="btn-renew"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={!isConnected || isPending}
            onClick={() => renew(duration)}
          >
            {isPending ? <><span className="spinner" />Processing…</> : `🔄 Renew +${duration} Days`}
          </button>

          {subscription.tier !== selectedTier && (
            <button
              id="btn-upgrade-tier"
              className="btn btn-outline"
              style={{ width: '100%' }}
              disabled={!isConnected || isPending}
              onClick={() => upgradeTier(selectedTier)}
            >
              ⬆️ Upgrade to {config.name}
            </button>
          )}

          <button
            id="btn-cancel"
            className="btn btn-danger btn-sm"
            style={{ width: '100%' }}
            disabled={!isConnected || isPending}
            onClick={cancel}
          >
            Cancel Subscription
          </button>
        </div>
      )}

      <PrivacyShield />
    </div>
  );
}

// ─── Features Section ─────────────────────────────────────────────────────────

function Features() {
  const features = [
    {
      icon: '🔐',
      title: 'Zero-Knowledge Proofs',
      description: 'Your subscription status is verified cryptographically without revealing who you are.',
    },
    {
      icon: '🌙',
      title: 'Midnight Network',
      description: 'Built on Midnight — the only blockchain with native data protection for smart contracts.',
    },
    {
      icon: '💎',
      title: 'Non-Custodial',
      description: 'You control your subscription. No company holds your private keys or personal data.',
    },
    {
      icon: '⚡',
      title: 'Instant Proof',
      description: 'Prove you have an active subscription instantly using your Midnight Lace wallet.',
    },
  ];

  return (
    <section className="features">
      <div className="container">
        <div className="tiers__header" style={{ marginBottom: 'var(--space-10)' }}>
          <h2 className="tiers__title">
            Why <span className="gradient-text">SubZero?</span>
          </h2>
        </div>
        <div className="features__grid">
          {features.map((f) => (
            <div key={f.title} className="feature-card">
              <span className="feature-card__icon">{f.icon}</span>
              <h3 className="feature-card__title">{f.title}</h3>
              <p className="feature-card__description">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Connect Prompt ───────────────────────────────────────────────────────────

function ConnectPrompt() {
  const { connectWallet, wallet } = useWallet();

  return (
    <div className="connect-prompt">
      <span className="connect-prompt__icon">🔐</span>
      <h2 className="connect-prompt__title">
        Connect your <span className="gradient-text">Lace Wallet</span>
      </h2>
      <p className="connect-prompt__subtitle">
        Connect the Midnight Lace browser extension to subscribe, renew, or
        manage your private subscription on-chain.
      </p>
      {wallet.error && (
        <div
          style={{
            padding: 'var(--space-4)',
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 'var(--radius-md)',
            marginBottom: 'var(--space-6)',
            maxWidth: 480,
            margin: '0 auto var(--space-6)',
            fontSize: '0.9rem',
            color: '#ef4444',
          }}
        >
          {wallet.error}
        </div>
      )}
      <button
        id="btn-connect-wallet-main"
        className="btn btn-gradient btn-lg"
        onClick={connectWallet}
        disabled={wallet.status === 'connecting'}
      >
        {wallet.status === 'connecting' ? (
          <>
            <span className="spinner" />
            Connecting…
          </>
        ) : (
          '🔗 Connect Lace Wallet'
        )}
      </button>
    </div>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <span className="footer__text">
          © 2025 SubZero · Built on{' '}
          <a
            href="https://midnight.network"
            target="_blank"
            rel="noopener noreferrer"
          >
            Midnight Network
          </a>
        </span>
        <div className="footer__links">
          <a
            href="https://docs.midnight.network"
            target="_blank"
            rel="noopener noreferrer"
            className="footer__link"
          >
            Docs
          </a>
          <a
            href="https://midnight.network/lace"
            target="_blank"
            rel="noopener noreferrer"
            className="footer__link"
          >
            Lace Wallet
          </a>
          <a
            href="https://midnight.network/faucet"
            target="_blank"
            rel="noopener noreferrer"
            className="footer__link"
          >
            Faucet
          </a>
        </div>
      </div>
    </footer>
  );
}

// ─── Main App Content ─────────────────────────────────────────────────────────

function AppContent() {
  const { wallet } = useWallet();
  const { subscription } = useContract();
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>(0);
  const [duration, setDuration] = useState(30);

  return (
    <div className="app">
      <Navbar />

      <main style={{ flex: 1 }}>
        <Hero totalSubscribers={subscription?.totalSubscribers ?? 0n} />

        {wallet.status !== 'connected' ? (
          <>
            <ConnectPrompt />
            <TierCards selectedTier={selectedTier} onSelect={setSelectedTier} />
          </>
        ) : (
          <>
            <TierCards selectedTier={selectedTier} onSelect={setSelectedTier} />

            <section className="subscription-panel">
              <div className="container">
                <div className="subscription-panel__grid">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                    <StatusCard />
                  </div>
                  <ActionPanel
                    selectedTier={selectedTier}
                    duration={duration}
                    onDurationChange={setDuration}
                  />
                </div>
              </div>
            </section>
          </>
        )}

        <Features />
      </main>

      <Footer />
      <TxToast />
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <WalletProvider>
      <ContractProvider>
        <AppContent />
      </ContractProvider>
    </WalletProvider>
  );
}
