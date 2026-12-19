'use client';
import { useCallback, useEffect, useState } from 'react';
import { createWalletClient, custom, isAddress, zeroAddress } from 'viem';
import {
  ADMIN_ROLE,
  ISSUER_ROLE,
  chain,
  deploymentBlock,
  describeError,
  explorerUrl,
  isConfigured,
  publicClient,
  registry,
  sha256Hex,
  shortAddress,
} from './lib/registry';

const HISTORY_WINDOW = 10000n; // newest blocks to scan for activity
const CHUNK = 2000n; // public RPC nodes reject large log ranges

const EVENT_LABELS = {
  CertificateIssued: 'Certificate registered',
  CertificateRevoked: 'Certificate revoked',
  RoleGranted: 'Role granted',
  RoleRevoked: 'Role removed',
};

function describeEvent(log) {
  const label = EVENT_LABELS[log.eventName] || log.eventName;
  if (log.args.documentHash) return { label, detail: log.args.documentHash };
  if (log.args.account) {
    const role = log.args.role === ISSUER_ROLE ? 'Issuer' : log.args.role === ADMIN_ROLE ? 'Administrator' : 'Role';
    return { label: `${role} ${label.toLowerCase()}`, detail: log.args.account };
  }
  return { label, detail: '' };
}

export default function Page() {
  const [account, setAccount] = useState('');
  const [walletChain, setWalletChain] = useState(null);
  const [roles, setRoles] = useState({ admin: false, issuer: false });
  const [fileName, setFileName] = useState('');
  const [hash, setHash] = useState('');
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState('');
  const [statusKind, setStatusKind] = useState('info');
  const [txHash, setTxHash] = useState('');
  const [busy, setBusy] = useState(false);
  const [issuerAddress, setIssuerAddress] = useState('');
  const [history, setHistory] = useState([]);
  const [historyError, setHistoryError] = useState('');

  const wrongNetwork = Boolean(account) && walletChain !== null && walletChain !== chain.id;

  const notify = (message, kind = 'info') => {
    setStatus(message);
    setStatusKind(kind);
  };

  // ---------- blockchain activity ----------
  const refreshHistory = useCallback(async () => {
    if (!isConfigured) return;
    try {
      const latest = await publicClient.getBlockNumber();
      const earliest = latest > HISTORY_WINDOW ? latest - HISTORY_WINDOW : 0n;
      const first = earliest > deploymentBlock ? earliest : deploymentBlock;
      const logs = [];
      for (let from = first; from <= latest; from += CHUNK) {
        const to = from + CHUNK - 1n < latest ? from + CHUNK - 1n : latest;
        logs.push(...(await publicClient.getContractEvents({ ...registry, fromBlock: from, toBlock: to })));
      }
      logs.sort((a, b) => Number(b.blockNumber - a.blockNumber) || b.logIndex - a.logIndex);
      setHistory(logs.slice(0, 30));
      setHistoryError('');
    } catch (e) {
      setHistoryError(describeError(e));
    }
  }, []);

  useEffect(() => {
    refreshHistory();
    const timer = setInterval(refreshHistory, 30000);
    return () => clearInterval(timer);
  }, [refreshHistory]);

  // ---------- wallet ----------
  const loadRoles = useCallback(async (address) => {
    if (!address || !isConfigured) {
      setRoles({ admin: false, issuer: false });
      return;
    }
    try {
      const [admin, issuer] = await Promise.all([
        publicClient.readContract({ ...registry, functionName: 'hasRole', args: [ADMIN_ROLE, address] }),
        publicClient.readContract({ ...registry, functionName: 'hasRole', args: [ISSUER_ROLE, address] }),
      ]);
      setRoles({ admin, issuer });
    } catch {
      setRoles({ admin: false, issuer: false });
    }
  }, []);

  useEffect(() => {
    const provider = window.ethereum;
    if (!provider) return undefined;
    const onAccounts = (accounts) => setAccount(accounts[0] || '');
    const onChain = (id) => setWalletChain(parseInt(id, 16));
    provider.request({ method: 'eth_accounts' }).then(onAccounts).catch(() => {});
    provider.request({ method: 'eth_chainId' }).then(onChain).catch(() => {});
    provider.on?.('accountsChanged', onAccounts);
    provider.on?.('chainChanged', onChain);
    return () => {
      provider.removeListener?.('accountsChanged', onAccounts);
      provider.removeListener?.('chainChanged', onChain);
    };
  }, []);

  useEffect(() => {
    loadRoles(account);
  }, [account, loadRoles]);

  async function connect() {
    if (!window.ethereum) throw new Error('Install MetaMask first');
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    setAccount(accounts[0]);
    return accounts[0];
  }

  async function switchNetwork(wallet) {
    try {
      await wallet.switchChain({ id: chain.id });
    } catch {
      await wallet.addChain({ chain });
      await wallet.switchChain({ id: chain.id });
    }
  }

  async function run(task) {
    setBusy(true);
    try {
      await task();
    } catch (e) {
      notify(describeError(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  // ---------- documents ----------
  async function useFile(file) {
    setHash('');
    setResult(null);
    setFileName(file?.name || '');
    if (!file) return;
    setHash(await sha256Hex(file));
    notify('Fingerprint ready. Select Verify document to check it.');
  }

  function onChoose(event) {
    run(() => useFile(event.target.files?.[0]));
  }

  function useSample(name) {
    run(async () => {
      const response = await fetch('/' + name);
      if (!response.ok) throw new Error('Could not load the sample file.');
      await useFile(new File([await response.blob()], name, { type: 'application/pdf' }));
    });
  }

  async function verify(target = hash) {
    if (!isConfigured || !target) throw new Error('Select a file first.');
    const [issuer, issuedAt, revoked] = await publicClient.readContract({
      ...registry,
      functionName: 'certificates',
      args: [target],
    });
    setResult({ issuer, issuedAt, revoked });
    if (!txHash) notify('');
  }

  // ---------- transactions ----------
  async function write(functionName, args) {
    if (!isConfigured) throw new Error('Deploy the contract first.');
    const sender = await connect();
    const wallet = createWalletClient({ chain, transport: custom(window.ethereum) });
    if ((await wallet.getChainId()) !== chain.id) await switchNetwork(wallet);

    notify('Confirm the transaction in MetaMask.');
    setTxHash('');
    const { request } = await publicClient.simulateContract({ ...registry, account: sender, functionName, args });
    const id = await wallet.writeContract(request);
    setTxHash(id);
    notify('Waiting for blockchain confirmation…');
    const receipt = await publicClient.waitForTransactionReceipt({ hash: id });
    if (receipt.status !== 'success') throw new Error('Transaction reverted');

    notify('Transaction confirmed.', 'success');
    await Promise.all([refreshHistory(), loadRoles(sender)]);
    if (hash) await verify();
  }

  const state = !result
    ? null
    : result.issuer === zeroAddress
      ? { kind: 'invalid', title: 'Not registered', note: 'No record matches this exact file. It may be a modified copy.' }
      : result.revoked
        ? { kind: 'invalid', title: 'Revoked', note: 'This certificate was registered but has since been revoked.' }
        : { kind: 'valid', title: 'Registered and valid', note: 'This exact file matches an active blockchain record.' };

  const roleLabel = roles.admin ? (roles.issuer ? 'Administrator and issuer' : 'Administrator') : roles.issuer ? 'Issuer' : 'Verifier';

  return (
    <main>
      <header>
        <div>
          <b className="brand">◈ VeriCert</b>
          <small> / {chain.name}</small>
        </div>
        <div className="wallet">
          {account && <span className="badge">{roleLabel}</span>}
          <button disabled={busy} onClick={() => run(connect)}>
            {account ? shortAddress(account) : 'Connect wallet'}
          </button>
        </div>
      </header>

      <section className="hero">
        <h1>
          Trust the record.
          <br />
          Verify the document.
        </h1>
        <p>
          Register and verify academic certificates using tamper-evident blockchain fingerprints. Files are hashed
          locally in your browser and never uploaded by this portal.
        </p>
      </section>

      {!isConfigured && <p className="notice error">Contract not deployed. Run the deployment script first.</p>}
      {wrongNetwork && (
        <p className="notice warn">
          Your wallet is on a different network. Switch to {chain.name} to send transactions.{' '}
          <button
            className="link"
            onClick={() =>
              run(async () => {
                await switchNetwork(createWalletClient({ chain, transport: custom(window.ethereum) }));
              })
            }
          >
            Switch network
          </button>
        </p>
      )}

      <div className="grid">
        <section>
          <h2>Verify a document</h2>
          <p>Choose the exact certificate PDF. Anyone can verify; no wallet is needed.</p>
          <input type="file" accept="application/pdf,.pdf" disabled={busy} onChange={onChoose} aria-label="Certificate PDF" />
          <p className="samples">
            No file handy? Try a sample:
            <button className="secondary small" disabled={busy} onClick={() => useSample('original.pdf')}>
              Original
            </button>
            <button className="secondary small" disabled={busy} onClick={() => useSample('modified.pdf')}>
              Modified copy
            </button>
          </p>
          {fileName && <p className="filename">{fileName}</p>}
          <code>{hash || 'The SHA-256 fingerprint appears here'}</code>
          <button disabled={busy || !hash} onClick={() => run(() => verify())}>
            Verify document
          </button>
          {state && (
            <div className={'result ' + state.kind} role="status">
              <strong>{state.title}</strong>
              <p>{state.note}</p>
              {result.issuer !== zeroAddress && (
                <p>
                  Issuer: {result.issuer}
                  <br />
                  Registered: {new Date(Number(result.issuedAt) * 1000).toLocaleString()}
                </p>
              )}
            </div>
          )}
        </section>

        <section>
          <h2>Issuer actions</h2>
          <p>Applies to the selected document. The contract checks your wallet’s permissions.</p>
          <button disabled={busy || !hash} onClick={() => run(() => write('issueCertificate', [hash]))}>
            Register certificate
          </button>
          <button className="secondary" disabled={busy || !hash} onClick={() => run(() => write('revokeCertificate', [hash]))}>
            Revoke certificate
          </button>

          <h2>Administrator</h2>
          <p>Authorize or remove an issuer by wallet address.</p>
          <input
            placeholder="Issuer wallet address (0x…)"
            value={issuerAddress}
            onChange={(e) => setIssuerAddress(e.target.value.trim())}
            aria-label="Issuer wallet address"
          />
          {issuerAddress && !isAddress(issuerAddress) && <p className="hint">That is not a valid wallet address.</p>}
          <button disabled={busy || !isAddress(issuerAddress)} onClick={() => run(() => write('grantRole', [ISSUER_ROLE, issuerAddress]))}>
            Authorize issuer
          </button>
          <button className="secondary" disabled={busy || !isAddress(issuerAddress)} onClick={() => run(() => write('revokeRole', [ISSUER_ROLE, issuerAddress]))}>
            Remove issuer
          </button>
        </section>
      </div>

      <p role="status" className={'notice ' + statusKind}>
        {status || 'Ready.'}{' '}
        {txHash &&
          (explorerUrl ? (
            <a href={`${explorerUrl}/tx/${txHash}`} target="_blank" rel="noreferrer">
              View transaction
            </a>
          ) : (
            <code>{txHash}</code>
          ))}
      </p>

      <section>
        <h2>Blockchain activity</h2>
        <p>Most recent registrations, revocations and permission changes. Updates every 30 seconds.</p>
        <button className="secondary" disabled={busy} onClick={() => run(refreshHistory)}>
          Refresh history
        </button>
        {historyError && <p className="notice error">{historyError}</p>}
        {!historyError && history.length === 0 && <p>No activity yet.</p>}
        {history.map((log) => {
          const { label, detail } = describeEvent(log);
          return (
            <article key={log.transactionHash + ':' + log.logIndex}>
              <b>{label}</b>
              {detail && <code>{detail}</code>}
              <small>
                Block {String(log.blockNumber)}
                {explorerUrl && (
                  <>
                    {' · '}
                    <a href={`${explorerUrl}/tx/${log.transactionHash}`} target="_blank" rel="noreferrer">
                      Transaction
                    </a>
                  </>
                )}
              </small>
            </article>
          );
        })}
      </section>

      <footer>
        VeriCert is an academic prototype. Registry contract: <code>{registry.address}</code>
      </footer>
    </main>
  );
}
