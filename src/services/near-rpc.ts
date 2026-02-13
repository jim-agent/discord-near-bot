import axios from 'axios';

const DEFAULT_RPC_URL = 'https://rpc.mainnet.near.org';

function getRpcUrl(): string {
  return process.env.NEAR_RPC_URL || DEFAULT_RPC_URL;
}

export interface AccountInfo {
  amount: string;
  locked: string;
  code_hash: string;
  storage_usage: number;
  storage_paid_at: number;
  block_height: number;
  block_hash: string;
}

export interface TransactionInfo {
  status: 'success' | 'failure' | 'unknown';
  signer_id: string;
  receiver_id: string;
  block_hash: string;
  actions: string[];
  receipts_outcome: number;
  gas_burnt: string;
  tokens_burnt: string;
}

export interface NetworkStats {
  num_active_accounts: number;
  num_validators: number;
  total_supply: string;
  gas_price: string;
  block_height: number;
  epoch_start_height: number;
}

/**
 * Makes a JSON-RPC call to NEAR node
 */
async function rpcCall(method: string, params: unknown): Promise<unknown> {
  try {
    const response = await axios.post(
      getRpcUrl(),
      {
        jsonrpc: '2.0',
        id: 'dontcare',
        method,
        params,
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000,
      }
    );

    if (response.data.error) {
      throw new Error(response.data.error.message || 'RPC error');
    }

    return response.data.result;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(`NEAR RPC error: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Gets account information for a NEAR wallet address
 */
export async function getAccountInfo(accountId: string): Promise<AccountInfo> {
  const result = await rpcCall('query', {
    request_type: 'view_account',
    finality: 'final',
    account_id: accountId,
  }) as { amount: string; locked: string; code_hash: string; storage_usage: number; storage_paid_at: number; block_height: number; block_hash: string };

  return {
    amount: result.amount,
    locked: result.locked,
    code_hash: result.code_hash,
    storage_usage: result.storage_usage,
    storage_paid_at: result.storage_paid_at,
    block_height: result.block_height,
    block_hash: result.block_hash,
  };
}

/**
 * Gets transaction details by hash
 */
export async function getTransaction(txHash: string, senderId: string): Promise<TransactionInfo> {
  const result = await rpcCall('tx', [txHash, senderId]) as {
    status: { SuccessValue?: string; Failure?: unknown };
    transaction: { signer_id: string; receiver_id: string; actions: Array<Record<string, unknown>> };
    transaction_outcome: { block_hash: string };
    receipts_outcome: Array<{ outcome: { gas_burnt: number; tokens_burnt: string } }>;
  };

  const status = result.status.SuccessValue !== undefined 
    ? 'success' 
    : result.status.Failure 
      ? 'failure' 
      : 'unknown';

  const totalGasBurnt = result.receipts_outcome.reduce(
    (acc, r) => acc + BigInt(r.outcome.gas_burnt),
    BigInt(0)
  );

  const totalTokensBurnt = result.receipts_outcome.reduce(
    (acc, r) => acc + BigInt(r.outcome.tokens_burnt),
    BigInt(0)
  );

  return {
    status,
    signer_id: result.transaction.signer_id,
    receiver_id: result.transaction.receiver_id,
    block_hash: result.transaction_outcome.block_hash,
    actions: result.transaction.actions.map(a => Object.keys(a)[0]),
    receipts_outcome: result.receipts_outcome.length,
    gas_burnt: totalGasBurnt.toString(),
    tokens_burnt: totalTokensBurnt.toString(),
  };
}

/**
 * Gets NEAR network statistics
 */
export async function getNetworkStats(): Promise<NetworkStats> {
  const [status, validators, gasPrice] = await Promise.all([
    rpcCall('status', []) as Promise<{
      sync_info: { latest_block_height: number; epoch_start_height: number };
      validators: Array<unknown>;
    }>,
    rpcCall('validators', [null]) as Promise<{
      current_validators: Array<unknown>;
    }>,
    rpcCall('gas_price', [null]) as Promise<{ gas_price: string }>,
  ]);

  // Get protocol config for total supply
  const protocolConfig = await rpcCall('EXPERIMENTAL_protocol_config', {
    finality: 'final',
  }) as { total_supply?: string };

  return {
    num_active_accounts: 0, // Not directly available via RPC
    num_validators: validators.current_validators.length,
    total_supply: protocolConfig.total_supply || '0',
    gas_price: gasPrice.gas_price,
    block_height: status.sync_info.latest_block_height,
    epoch_start_height: status.sync_info.epoch_start_height,
  };
}

/**
 * Validates if a string looks like a valid NEAR account ID
 */
export function isValidAccountId(accountId: string): boolean {
  // NEAR account IDs: 2-64 chars, lowercase alphanumeric + _ - .
  const pattern = /^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/;
  return accountId.length >= 2 && accountId.length <= 64 && pattern.test(accountId);
}

/**
 * Validates if a string looks like a valid NEAR transaction hash
 */
export function isValidTxHash(hash: string): boolean {
  // NEAR tx hashes are base58 encoded, typically 43-44 characters
  const base58Pattern = /^[1-9A-HJ-NP-Za-km-z]{43,44}$/;
  return base58Pattern.test(hash);
}

/**
 * Converts yoctoNEAR to NEAR (1 NEAR = 10^24 yoctoNEAR)
 */
export function yoctoToNear(yocto: string): string {
  const value = BigInt(yocto);
  const nearWhole = value / BigInt(10 ** 24);
  const nearFraction = value % BigInt(10 ** 24);
  const fractionStr = nearFraction.toString().padStart(24, '0').slice(0, 6);
  return `${nearWhole}.${fractionStr}`;
}
