# Live Demo Script

About 3 minutes of the 10-minute presentation. Practise it once on the real setup first.

## Before you start

- MetaMask installed, on **Sepolia**, with an **authorized issuer or administrator** wallet that has test ETH.
- A second wallet that is **not** an issuer (for the access-control step).
- The website open, with `frontend/public/original.pdf` and `modified.pdf` ready (the sample buttons also load them).
- A backup: run `npm run demo` in a terminal, or keep a screen recording, in case the network is slow.

## Steps

| # | Do | Say / expected result |
|---|---|---|
| 1 | Connect the issuer wallet | The badge shows **Issuer** or **Administrator** |
| 2 | Choose `original.pdf` | A SHA-256 fingerprint appears. "The file never leaves the browser." |
| 3 | **Verify document** | **Not registered**: nothing is on the blockchain yet |
| 4 | **Register certificate**, confirm in MetaMask | Status shows confirmation and a link to Etherscan |
| 5 | **Verify document** | **Registered and valid**, with issuer and date |
| 6 | Choose `modified.pdf`, **Verify document** | **Not registered**: a changed file has a different fingerprint, so tampering is detected |
| 7 | Choose `original.pdf` again, **Revoke certificate** | Confirm in MetaMask |
| 8 | **Verify document** | **Revoked** |
| 9 | Switch to the non-issuer wallet and try **Register certificate** on `modified.pdf` | A clear message: the wallet lacks the required role. No fee is spent, because the check runs before MetaMask opens |
| 10 | Scroll to **Blockchain activity** | Registrations and revocations are listed with transaction links |

## Points to make

- Only the fingerprint is stored. The certificate stays private.
- Permissions are enforced by the contract, not by the website.
- Limitation: this proves an authorized issuer registered the exact file, not that the qualification itself is genuine.
