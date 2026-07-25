#!/usr/bin/env node
/**
 * Subscription DApp CLI
 *
 * Usage:
 *   subscription-cli deploy
 *   subscription-cli subscribe --address <CONTRACT_ADDRESS> --days 30 --tier 1
 *   subscription-cli renew --address <CONTRACT_ADDRESS> --days 30
 *   subscription-cli cancel --address <CONTRACT_ADDRESS>
 *   subscription-cli status --address <CONTRACT_ADDRESS>
 */

import 'dotenv/config';
import { Command } from 'commander';
import pino from 'pino';
import {
  SubscriptionAPI,
  SubscriptionTier,
  TIER_NAMES,
  TIER_PRICES_PER_DAY,
  createSubscriptionPrivateState,
  buildSubscriptionWitnesses,
  CONTRACT_ADDRESS,
  PROOF_SERVER_URL,
  INDEXER_URL,
  INDEXER_WS_URL,
  NODE_URL,
} from '@subscription-dapp/api';

const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  transport: {
    target: 'pino-pretty',
    options: { colorize: true },
  },
});

// ─── CLI Setup ────────────────────────────────────────────────────────────────

const program = new Command();

program
  .name('subscription-cli')
  .description('CLI for the Midnight Subscription DApp')
  .version('1.0.0');

// ─── Shared Provider Builder ──────────────────────────────────────────────────

async function getProviders() {
  const privateState = createSubscriptionPrivateState();
  const witnesses = buildSubscriptionWitnesses(privateState);

  // Dynamically import to avoid issues before build
  const { buildProviders } = await import('@subscription-dapp/api');
  const providers = await buildProviders(
    {
      proofServerUrl: process.env.PROOF_SERVER_URL ?? PROOF_SERVER_URL,
      indexerUrl: process.env.INDEXER_URL ?? INDEXER_URL,
      indexerWsUrl: process.env.INDEXER_WS_URL ?? INDEXER_WS_URL,
      nodeUrl: process.env.NODE_URL ?? NODE_URL,
      networkId: 'TestNet' as any,
    },
    privateState
  );

  const api = new SubscriptionAPI(providers as any, witnesses);
  return { api, privateState, witnesses };
}

// ─── DEPLOY Command ───────────────────────────────────────────────────────────

program
  .command('deploy')
  .description('Deploy a new Subscription contract to the Midnight network')
  .option('--network <network>', 'Target network (preprod | mainnet)', 'preprod')
  .option('--basic-price <price>', 'Basic tier price per day (tDUST)', '100')
  .option('--pro-price <price>', 'Pro tier price per day (tDUST)', '250')
  .option('--enterprise-price <price>', 'Enterprise tier price per day (tDUST)', '500')
  .action(async (opts) => {
    logger.info('=== Deploying Subscription Contract ===');
    logger.info(`Network: ${opts.network}`);
    logger.info(`Prices: Basic=${opts.basicPrice} Pro=${opts.proPrice} Enterprise=${opts.enterprisePrice} tDUST/day`);

    const { api } = await getProviders();

    // Generate owner commitment from a random key (in real usage, derive from wallet)
    const ownerKey = crypto.getRandomValues(new Uint8Array(32));

    try {
      const deployed = await api.deploy(
        ownerKey,
        BigInt(opts.basicPrice),
        BigInt(opts.proPrice),
        BigInt(opts.enterprisePrice)
      );

      const address = (deployed as any).deployTxData?.public?.contractAddress;
      logger.info('');
      logger.info('=== DEPLOYMENT SUCCESSFUL ===');
      logger.info(`Contract Address: ${address}`);
      logger.info('');
      logger.info('Next Steps:');
      logger.info('  1. Copy the contract address above');
      logger.info('  2. Replace <YOUR_DEPLOYED_CONTRACT_ADDRESS> in:');
      logger.info('     - README.md');
      logger.info('     - subscription-ui/src/config/contract.ts');
      logger.info('     - .env files');
    } catch (err) {
      logger.error({ err }, 'Deployment failed');
      process.exit(1);
    }
  });

// ─── SUBSCRIBE Command ────────────────────────────────────────────────────────

program
  .command('subscribe')
  .description('Subscribe to the service')
  .requiredOption('--address <address>', 'Contract address', CONTRACT_ADDRESS)
  .option('--days <days>', 'Subscription duration in days', '30')
  .option('--tier <tier>', 'Tier: 0=Basic, 1=Pro, 2=Enterprise', '0')
  .action(async (opts) => {
    const tier = parseInt(opts.tier) as SubscriptionTier;
    const days = parseInt(opts.days);
    const price = TIER_PRICES_PER_DAY[tier] * BigInt(days);

    logger.info(`Subscribing to ${TIER_NAMES[tier]} for ${days} days...`);
    logger.info(`Estimated cost: ${price} tDUST`);

    const { api } = await getProviders();

    try {
      const contract = await api.connect(opts.address);
      await api.subscribe(contract, days, tier);
      logger.info('✅ Subscription activated!');
    } catch (err) {
      logger.error({ err }, 'Subscription failed');
      process.exit(1);
    }
  });

// ─── RENEW Command ────────────────────────────────────────────────────────────

program
  .command('renew')
  .description('Renew an existing subscription')
  .requiredOption('--address <address>', 'Contract address', CONTRACT_ADDRESS)
  .option('--days <days>', 'Additional days to add', '30')
  .action(async (opts) => {
    const days = parseInt(opts.days);
    logger.info(`Renewing subscription for ${days} more days...`);

    const { api } = await getProviders();

    try {
      const contract = await api.connect(opts.address);
      await api.renew(contract, days);
      logger.info('✅ Subscription renewed!');
    } catch (err) {
      logger.error({ err }, 'Renewal failed');
      process.exit(1);
    }
  });

// ─── CANCEL Command ───────────────────────────────────────────────────────────

program
  .command('cancel')
  .description('Cancel an active subscription')
  .requiredOption('--address <address>', 'Contract address', CONTRACT_ADDRESS)
  .action(async (opts) => {
    logger.info('Cancelling subscription...');

    const { api } = await getProviders();

    try {
      const contract = await api.connect(opts.address);
      await api.cancel(contract);
      logger.info('✅ Subscription cancelled!');
    } catch (err) {
      logger.error({ err }, 'Cancellation failed');
      process.exit(1);
    }
  });

// ─── STATUS Command ───────────────────────────────────────────────────────────

program
  .command('status')
  .description('Check subscription status')
  .requiredOption('--address <address>', 'Contract address', CONTRACT_ADDRESS)
  .action(async (opts) => {
    logger.info('Checking subscription status...');

    const { api } = await getProviders();

    try {
      const contract = await api.connect(opts.address);
      const ledger = (contract as any).ledger;

      logger.info('=== Subscription Status ===');
      logger.info(`Total Subscribers: ${ledger?.totalSubscribers ?? 'N/A'}`);
    } catch (err) {
      logger.error({ err }, 'Status check failed');
      process.exit(1);
    }
  });

// ─── UPGRADE Command ──────────────────────────────────────────────────────────

program
  .command('upgrade')
  .description('Upgrade subscription tier')
  .requiredOption('--address <address>', 'Contract address', CONTRACT_ADDRESS)
  .requiredOption('--tier <tier>', 'New tier: 0=Basic, 1=Pro, 2=Enterprise')
  .action(async (opts) => {
    const tier = parseInt(opts.tier) as SubscriptionTier;
    logger.info(`Upgrading to ${TIER_NAMES[tier]} tier...`);

    const { api } = await getProviders();

    try {
      const contract = await api.connect(opts.address);
      await api.upgradeTier(contract, tier);
      logger.info(`✅ Upgraded to ${TIER_NAMES[tier]}!`);
    } catch (err) {
      logger.error({ err }, 'Upgrade failed');
      process.exit(1);
    }
  });

// ─── Parse ────────────────────────────────────────────────────────────────────

program.parse(process.argv);
