# VeriCert

**Blockchain-based academic credential verification.**
*Trust the record. Verify the document.*

VeriCert is a prototype that lets authorized issuers register the SHA-256 fingerprint of an academic certificate on the Ethereum blockchain, and lets anyone check whether a document matches a registered, still-valid record. Documents are hashed locally in the browser; the file itself is never uploaded or stored on-chain.

Built with Solidity, Hardhat, Next.js, viem and MetaMask. Deployed on the Ethereum **Sepolia** testnet.

---

## 1. How it works

```
Select PDF  ->  browser computes SHA-256 fingerprint  ->  site asks the smart contract
            ->  contract returns issuer, date and status  ->  result shown to the user
```

- **Register** (issuer): the fingerprint is stored on-chain together with the issuer's wallet and a timestamp.
- **Verify** (anyone): the fingerprint is looked up. No wallet and no fee needed.
- **Revoke** (issuer or admin): marks the record as revoked. Later checks report "Revoked".
- **Tamper detection**: changing even one byte of a file changes its fingerprint, so a modified copy shows as "Not registered".

## 2. Live deployment

| Property | Details |
|---|---|
| Network | Ethereum Sepolia testnet (chain ID 11155111) |
| Contract address | `0x33361728406A39c4C2964DfC80F000d4158C7679` |
| Explorer | https://sepolia.etherscan.io/address/0x33361728406A39c4C2964DfC80F000d4158C7679 |
| Website (Vercel) | https://veri-cert-a5v2zbnbr-team-23-bb88.vercel.app |
| Repository | https://github.com/tanzirrabby/VeriCert-main |
| IPFS | Not implemented (listed under future work) |

## 3. User roles

| Role | Can do |
|---|---|
| Administrator | Authorize and remove issuers; revoke any certificate |
| Authorized issuer | Register certificates; revoke certificates they issued |
| Verifier / anyone | Verify documents (read-only) |

Removing an issuer blocks **future** registrations. Certificates they already issued stay valid until revoked.

## 4. Repository structure

```
contracts/CertificateRegistry.sol   Smart contract (OpenZeppelin AccessControl)
test/CertificateRegistry.test.js    27 automated contract tests
scripts/deploy.js                   Deploy and write frontend config
scripts/demo.js                     Scripted end-to-end demo (no wallet needed)
scripts/hash.js                     Print a file's SHA-256 fingerprint
scripts/use-sepolia.js              Point the website back at the Sepolia contract
frontend/app/page.js                Main web page
frontend/app/lib/registry.js        Blockchain client, hashing and error messages
frontend/app/deployment.json        Active contract address + ABI (used by the website)
frontend/app/deployment.sepolia.json  Saved copy of the Sepolia deployment
frontend/public/                    Fictional sample PDFs (original and modified)
docs/                               Architecture, user guide, demo script, test report, pitch
.github/workflows/ci.yml            Runs compile, tests and frontend build on every push
```

## 5. Quick start (local)

**Requirements:** Node.js 20 or newer, npm, Git, a browser with the MetaMask extension.

```bash
npm install
npm run compile
npm test            # 27 tests should pass
npm run demo        # scripted walkthrough, prints each step
```

### Run the website against a local blockchain

Use three terminals.

```bash
# Terminal A: local blockchain (keep running)
npm run node

# Terminal B: deploy the contract (rewrites frontend/app/deployment.json)
npm run deploy:local

# Terminal C: website
cd frontend
npm install
cp .env.example .env.local        # Windows PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000.

**MetaMask network:** name `Hardhat Local`, RPC `http://127.0.0.1:8545`, chain ID `31337`, symbol `ETH`.
Import **Account #0** from Terminal A. It is the administrator and an issuer. These keys are public; use them locally only, never on a real network.

> `deploy:local` replaces the website's contract config. To go back to the shared Sepolia contract, run `npm run use:sepolia`.

Windows users can use `npm.cmd` instead of `npm` if PowerShell blocks scripts.

## 6. Using the existing Sepolia contract

The shared contract is already deployed, so you do not need to redeploy to use the site.

For local development against it:

```bash
npm run use:sepolia
cd frontend
cp .env.example .env.local
# edit .env.local and set:
# NEXT_PUBLIC_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
npm run dev
```

Then switch MetaMask to Sepolia. Only the wallet that deployed the shared contract is its administrator, so registering requires an authorized wallet. To get full control, deploy your own copy (next section).

## 7. Deploy your own copy to Sepolia

1. Create a **new MetaMask wallet used only for testing**.
2. Get free Sepolia ETH from a faucet (search for "Sepolia faucet").
3. Copy `.env.example` to `.env` in the project root and fill in:
   ```
   SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
   DEPLOYER_PRIVATE_KEY=<private key of the test wallet>
   ETHERSCAN_API_KEY=<optional, for source verification>
   ```
4. Deploy:
   ```bash
   npm run deploy:sepolia
   ```
   This writes `frontend/app/deployment.json` and `deployment.sepolia.json` with your new address.
5. Optional: verify the source on Etherscan: `npx hardhat verify --network sepolia <address>`.
6. Update the addresses in this README and `docs/architecture.md`.

Never commit `.env` or any private key. `.gitignore` already excludes them.

## 8. Publish the website (Vercel)

1. Push the repository to GitHub.
2. In Vercel, import the repo and set **Root Directory** to `frontend`.
3. Add environment variable `NEXT_PUBLIC_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com`.
4. Make sure `frontend/app/deployment.json` points at the Sepolia contract you want, then deploy.

## 9. Using the website

| Task | Steps |
|---|---|
| Verify | Choose the PDF (or press **Original** / **Modified copy** under the file picker), then **Verify document** |
| Register | Connect an authorized wallet, choose the PDF, **Register certificate**, confirm in MetaMask |
| Revoke | Choose the registered PDF, **Revoke certificate**, confirm in MetaMask |
| Manage issuers | As administrator, paste a wallet address, then **Authorize issuer** or **Remove issuer** |

After connecting, a badge next to the wallet button shows your role: Administrator, Issuer or Verifier. The activity list at the bottom shows recent registrations, revocations and role changes with links to Etherscan.

A step-by-step presentation script is in [`docs/DEMO-SCRIPT.md`](docs/DEMO-SCRIPT.md).

## 10. Testing and validation

| Check | Result |
|---|---|
| Automated smart contract tests | **27 passing** (see [`docs/TEST-REPORT.md`](docs/TEST-REPORT.md)) |
| Scripted end-to-end demo (`npm run demo`) | Completes; all steps behave as expected |
| Frontend production build (`next build`) | Successful |
| Frontend logic against a local chain (hash, lookup, roles, events) | All checks passed |
| `npm audit` for the frontend | 0 vulnerabilities |
| `npm audit` for contract tooling (dev only) | Advisories in development dependencies; see [`SECURITY.md`](SECURITY.md) |
| Sepolia deployment and Vercel hosting | Completed by the team |

Run `npm test` yourself and keep a screenshot of the output as evidence for your report.

## 11. Security and privacy

- Fingerprints are computed locally with SHA-256; no document is uploaded or stored on-chain.
- Permissions are enforced by the contract (OpenZeppelin AccessControl), not by the website.
- Transactions are simulated before MetaMask opens, so a wallet without permission gets a clear message instead of a failed paid transaction.
- Secrets stay out of Git through `.gitignore`.
- Use only fictional certificates and dedicated test wallets.

Public blockchain records expose wallet addresses, fingerprints and timestamps. See [`SECURITY.md`](SECURITY.md).

## 12. Limitations

- Testnet only; not production infrastructure.
- Exact-file matching: re-saving or reformatting a PDF changes its fingerprint.
- Registration proves a trusted issuer registered the file, not that the qualification itself is genuine.
- The system relies on trusted administrators and issuers.
- Writes need Sepolia ETH; availability depends on the RPC provider.
- No independent security audit.
- The activity list scans the most recent ~10,000 blocks, so very old events may not appear (they remain on-chain and on Etherscan).

## 13. Future improvements

- Institutional identity verification
- QR-code verification links
- Decentralized identifiers and verifiable credentials
- IPFS for non-sensitive documents
- Institution dashboard
- Mobile app
- Multi-signature administration
- Independent smart contract audit
- Production network deployment after security and privacy review

## 14. Project team

**Team 23**

| Member | Contribution |
|---|---|
| Raffy Md Mehedi Khan | Project development, blockchain integration and deployment |
| Islam Tanvir AL | *Add contribution* |

Add every member and their real contributions, matching the GitHub commit history, before submission.

## 15. Academic disclaimer

VeriCert is an academic prototype for educational and demonstration purposes. It is not an accredited credential verification service. Use only fictional or properly authorized documents.

---

*VeriCert. Trust the record. Verify the document. Developed by Team 23.*
