# What changed from the original upload

The smart contract is **unchanged** (byte for byte), so it still matches the contract already deployed on Sepolia at `0x33361728406A39c4C2964DfC80F000d4158C7679`.

## Smart contract tooling
- Tests expanded from 8 to **27**, grouped by feature, with clearer names. They cover issuer removal, admin override, self-promotion attempts, re-registering a revoked hash and more.
- New `npm run demo`: a scripted walkthrough using the real sample PDFs, handy as a backup for the live demo.
- New `npm run hash -- <file>`: prints a file's SHA-256 fingerprint to cross-check against Etherscan.
- `deploy.js` now saves a Sepolia copy of the config; new `npm run use:sepolia` switches the website back to it. This prevents the easy mistake of a local deploy overwriting the shared Sepolia config.

## Website
- **Faster activity list.** It used to scan every block from deployment to now in 2,000-block chunks, which gets slower forever on Sepolia. It now scans the most recent 10,000 blocks.
- **Role badge** (Administrator, Issuer, Verifier) next to the wallet button.
- **Wrong-network banner** with a Switch network button; wallet and network changes are picked up automatically.
- **Plain-language errors** instead of raw contract messages (for example, a wallet without permission is told so).
- **Sample buttons** (Original, Modified copy) so the demo works without hunting for files.
- Result card now explains what each status means.
- Activity list shows readable labels (Certificate registered, Issuer role granted) with Etherscan links.
- Code split into `page.js` and `lib/registry.js` and formatted for readability; basic accessibility fixes (labels, keyboard focus outline).

## Project
- README rewritten in proper Markdown with accurate test count, setup, Sepolia deployment and Vercel steps.
- New docs: `docs/TEST-REPORT.md`, `docs/DEMO-SCRIPT.md`, this file. Pitch and user guide updated.
- SECURITY.md now states the audit results accurately, including the dev-tooling advisories.
- Added MIT `LICENSE`, `.nvmrc`, GitHub Actions CI, corrected `.env.example` files, and npm scripts.

## Things you still need to do yourself
- Fill in each team member's real contribution in the README team table.
- Run `npm test` locally and screenshot the output.
- Try the website once with real MetaMask (see `docs/DEMO-SCRIPT.md`); automated checks cannot click through a wallet.
- If you deploy your own contract, update the addresses in the README and `docs/architecture.md`.
