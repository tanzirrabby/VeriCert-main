import {
  createPublicClient,
  defineChain,
  http,
  keccak256,
  toBytes,
  zeroAddress,
  zeroHash,
} from 'viem';
import deployment from '../deployment.json';

export const SEPOLIA_ID = 11155111;

export const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL || 'http://127.0.0.1:8545';

export const chain = defineChain({
  id: deployment.chainId,
  name: deployment.chainId === SEPOLIA_ID ? 'Sepolia' : 'Hardhat Local',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: { default: { http: [rpcUrl] } },
});

export const publicClient = createPublicClient({ chain, transport: http(rpcUrl) });

export const registry = { address: deployment.address, abi: deployment.abi };
export const deploymentBlock = BigInt(deployment.block || 0);
export const isConfigured = deployment.address !== zeroAddress;

export const ISSUER_ROLE = keccak256(toBytes('ISSUER_ROLE'));
export const ADMIN_ROLE = zeroHash; // OpenZeppelin DEFAULT_ADMIN_ROLE

export const explorerUrl = chain.id === SEPOLIA_ID ? 'https://sepolia.etherscan.io' : null;

export function shortAddress(address) {
  return address ? `${address.slice(0, 6)}…${address.slice(-4)}` : '';
}

// SHA-256 of a File, computed in the browser. The file never leaves the device.
export async function sha256Hex(file) {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  return '0x' + hex;
}

// Turns contract and wallet errors into messages a non-developer can act on.
export function describeError(error) {
  const text = [error?.shortMessage, error?.details, error?.message].filter(Boolean).join(' ');
  const rules = [
    [/User rejected|User denied|rejected the request/i, 'You cancelled the request in your wallet.'],
    [/Already registered/i, 'This certificate is already registered.'],
    [/Already revoked/i, 'This certificate is already revoked.'],
    [/Not registered/i, 'This certificate is not registered, so it cannot be revoked.'],
    [/Not authorized/i, 'This wallet is not allowed to revoke this certificate. Only its issuer or the administrator can.'],
    [/AccessControlUnauthorizedAccount/i, 'This wallet does not have the required role (issuer or administrator).'],
    [/Invalid hash/i, 'That fingerprint is not valid.'],
    [/insufficient funds/i, 'This wallet has no test ETH for the network fee. Get Sepolia ETH from a faucet.'],
    [/Install MetaMask/i, 'MetaMask was not found. Install the MetaMask extension to continue.'],
    [/fetch failed|HTTP request failed|Failed to fetch|network request/i, 'Could not reach the blockchain network. Check your connection and try again.'],
  ];
  for (const [pattern, message] of rules) if (pattern.test(text)) return message;
  return error?.shortMessage || error?.message || 'Something went wrong.';
}
