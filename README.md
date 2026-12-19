# VeriCert

**Blockchain-based academic credential verification.**
*Trust the record. Verify the document.*

VeriCert is a prototype that lets authorized issuers register the SHA-256 fingerprint of an academic certificate on the Ethereum blockchain, and lets anyone check whether a document matches a registered, still-valid record.

Documents are hashed locally in the browser. The file itself is never uploaded and never stored on-chain.

## The problem

Academic certificates are easy to forge and slow to verify. Checking one usually means contacting the institution, waiting for a reply and trusting a document that anyone could have edited.

## The solution

Every file has a unique digital fingerprint. If a single character changes, the fingerprint changes completely. VeriCert stores the fingerprint of each genuine certificate in a public smart contract, so any later copy can be compared against it in seconds, with no middleman.

```
Select PDF  ->  browser computes SHA-256 fingerprint  ->  site asks the smart contract
            ->  contract returns issuer, date and status  ->  result shown to the user
```

## Features

- **Register**: an authorized issuer stores a certificate's fingerprint, with the issuer's wallet and a timestamp.
- **Verify**: anyone can check a document. No wallet and no fee are needed.
- **Tamper detection**: a modified copy has a different fingerprint and shows as "Not registered".
- **Revoke**: an issuer or the administrator can mark a certificate as revoked. Later checks report "Revoked".
- **Role-based access control**: only authorized wallets can register or revoke. Permissions are enforced by the contract, not the website.
- **Private by design**: hashing happens in the browser, so the document never leaves the user's device.
- **Transparent history**: registrations, revocations and permission changes are listed with links to the blockchain explorer.
- **Clear feedback**: role badge, wrong-network warning and plain-language error messages.

## User roles

| Role | Can do |
|---|---|
| Administrator | Authorize and remove issuers; revoke any certificate |
| Authorized issuer | Register certificates; revoke certificates they issued |
| Verifier (anyone) | Verify documents (read-only) |

Removing an issuer blocks future registrations. Certificates they already issued stay valid until revoked.

## Verification results

| Result | Meaning |
|---|---|
| Registered and valid | The exact file matches an active record |
| Revoked | The file was registered but has since been revoked |
| Not registered | No record matches this exact file. It may be modified, or was never registered |

## Technology

| Technology | Purpose |
|---|---|
| Solidity 0.8.24 + OpenZeppelin AccessControl | Smart contract and permissions |
| Hardhat | Compile, test and deploy |
| Ethereum Sepolia testnet | Blockchain network |
| Next.js + React | Web application |
| viem | Blockchain communication |
| MetaMask | Wallet and transaction signing |
| Web Crypto API (SHA-256) | Local document fingerprints |

## Deployment

| Property | Details |
|---|---|
| Network | Ethereum Sepolia testnet (chain ID 11155111) |
| Contract address | `0x33361728406A39c4C2964DfC80F000d4158C7679` |
| Explorer | https://sepolia.etherscan.io/address/0x33361728406A39c4C2964DfC80F000d4158C7679 |

## Repository structure

```
contracts/    Solidity smart contract
test/         27 automated contract tests
scripts/      Deploy, demo, hash and config helper scripts
frontend/     Next.js web application and sample PDFs
docs/         Setup, user guide, architecture, demo script, test report
.github/      Continuous integration (compile, test, build)
```

## Getting started

```bash
npm install
npm test        # 27 tests should pass
npm run demo    # scripted walkthrough
```

Full instructions for running the website, using a local blockchain, deploying to Sepolia and publishing are in [`docs/SETUP.md`](docs/SETUP.md). A usage guide is in [`docs/user-guide.md`](docs/user-guide.md).

## Documentation

| Document | Contents |
|---|---|
| [`docs/SETUP.md`](docs/SETUP.md) | Install, run locally, deploy, publish |
| [`docs/user-guide.md`](docs/user-guide.md) | How to verify, register and revoke |
| [`docs/architecture.md`](docs/architecture.md) | System design and workflows |
| [`docs/TEST-REPORT.md`](docs/TEST-REPORT.md) | Test results and coverage |
| [`docs/DEMO-SCRIPT.md`](docs/DEMO-SCRIPT.md) | Step-by-step live demo |
| [`SECURITY.md`](SECURITY.md) | Security and privacy notes |

## Limitations

- Testnet only; not production infrastructure.
- Exact-file matching: re-saving or reformatting a PDF changes its fingerprint.
- Registration proves a trusted issuer registered the file, not that the qualification itself is genuine.
- The system relies on trusted administrators and issuers.
- Writes need Sepolia test ETH, and availability depends on the RPC provider.
- No independent security audit.
- Public blockchain records expose wallet addresses, fingerprints and timestamps.

## Future improvements

- Institutional identity verification
- QR-code verification links
- Decentralized identifiers and verifiable credentials
- IPFS for non-sensitive documents
- Institution dashboard and mobile app
- Multi-signature administration
- Independent smart contract audit
- Production network deployment after security and privacy review

## Disclaimer

VeriCert is an academic prototype for educational and demonstration purposes. It is not an accredited credential verification service. Use only fictional or properly authorized documents.

## License

Released under the [MIT License](LICENSE).
