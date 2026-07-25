/// <reference types="vite/client" />

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface ImportMetaEnv {
  readonly VITE_CONTRACT_ADDRESS: string;
  readonly VITE_PROOF_SERVER_URL: string;
  readonly VITE_INDEXER_URL: string;
  readonly VITE_INDEXER_WS_URL: string;
  readonly VITE_NODE_URL: string;
  readonly VITE_NETWORK: string;
}
