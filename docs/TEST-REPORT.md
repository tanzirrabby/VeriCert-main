# VeriCert Test Report

## 1. Summary

| Item | Result |
|---|---|
| Smart contract tests | 27 passing, 0 failing |
| Scripted end-to-end demo | Completed |
| Frontend production build | Successful (Next.js 15.5.31) |
| Frontend logic against a local chain | 11 of 11 checks passed |

## 2. How the results were produced

The tests were run with Hardhat 2.26.3 on Node.js 22 using Solidity 0.8.24. The run environment could not download the native Solidity compiler, so the same compiler version was loaded from the `solc` npm package (solc-js). The contract and tests are identical either way.

**Before submitting, run `npm test` on your own machine and keep a screenshot of the output.** That is your own evidence, produced by your own run.

## 3. Automated contract tests (`npm test`)

```
CertificateRegistry
    deployment
      ✔ gives the deployer both the admin and issuer roles
      ✔ gives no roles to other wallets by default
    issuing certificates
      ✔ issues a certificate, emits an event and verifies it
      ✔ records the issuer, a timestamp and a not-revoked flag
      ✔ rejects issuance from a wallet without the issuer role
      ✔ rejects a duplicate registration
      ✔ rejects the zero hash
      ✔ keeps different certificates independent
    verifying certificates
      ✔ does not verify a modified document
      ✔ does not verify a document that was never registered
      ✔ lets anyone read verification results without a transaction
      ✔ detects a one-character change in the source document
    revoking certificates
      ✔ lets the original issuer revoke and emits an event
      ✔ lets the admin revoke a certificate issued by someone else
      ✔ prevents revoking twice
      ✔ blocks a different issuer from revoking
      ✔ blocks a stranger from revoking
      ✔ rejects revoking a certificate that does not exist
      ✔ does not allow re-registering a revoked certificate
    managing issuers
      ✔ lets the admin authorize an issuer and emits RoleGranted
      ✔ stops a removed issuer from issuing new certificates
      ✔ keeps certificates valid after their issuer is removed
      ✔ lets the admin revoke after the issuer was removed
      ✔ stops a removed issuer from revoking their own certificate
      ✔ rejects role grants from non-admins
      ✔ rejects role removal by non-admins
      ✔ does not let an issuer promote themselves to admin
  27 passing (2s)
```

## 4. What the tests cover

| Area | What is checked |
|---|---|
| Deployment | Deployer gets admin and issuer roles; other wallets get none |
| Issuing | Authorized issue works and emits an event; record stores issuer, time, status; unauthorized wallets, duplicates and the zero hash are rejected |
| Verifying | Modified and unknown documents fail; a one-character change is detected; anyone can read results |
| Revoking | Issuer and admin can revoke; other issuers and strangers cannot; no double revoke; unknown hash rejected; revoked hash cannot be re-registered |
| Issuer management | Admin can grant and remove; removed issuers cannot issue or revoke; old certificates stay valid until revoked; admin can still revoke; non-admins cannot grant or remove roles; issuers cannot make themselves admin |

## 5. Scripted demo (`npm run demo`)

The demo registers the real sample PDFs from `frontend/public/` on a temporary in-memory chain.

```
VeriCert scripted demo
    Contract               0x5FbDB2315678afecb367f032d93F642f64180aa3
    Admin                  0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
    original.pdf hash      0x20a03edb6e4067134b96eade9a94e4eceb70786d6aeda7afc2c1cd6cbf095566
    modified.pdf hash      0x7f2aef2ac7895cda59eb9bc7acdf18e936e2a28264f9654c9611bcaef39c342c

[1] A stranger tries to register a certificate
    Result                 Rejected by the contract (AccessControlUnauthorizedAccount)

[2] Admin authorizes an issuer
    Issuer authorized      0x70997970C51812dc3A010C7d01b50e0d17dc79C8

[3] Issuer registers original.pdf
    verify(original.pdf)   true

[4] Someone presents modified.pdf (tampered copy)
    verify(modified.pdf)   false
    -> fingerprint differs, so the tampered file is not registered.

[5] Issuer revokes original.pdf
    verify(original.pdf)   false

[6] Admin removes the issuer; new registrations are blocked
    Result                 Rejected by the contract (AccessControlUnauthorizedAccount)

Demo finished: all steps behaved as expected.
```

## 6. Frontend checks against a local chain

Using the same viem calls as the website, against a local Hardhat node:

- Browser-style SHA-256 of `original.pdf` and `modified.pdf` differ.
- An unregistered file reads back as the zero address.
- The admin has the admin role; another wallet has no issuer role.
- An unauthorized registration is rejected at simulation, before any wallet prompt.
- A registered record has an issuer, a timestamp and revoked set to false.
- The modified file reads as not registered.
- After revocation the revoked flag is true.
- Event history decodes issued, revoked and role-granted events, and role events expose the role and account used by the activity list.

## 7. Not covered

- Clicking through the interface with a real MetaMask wallet. Do this manually using `docs/DEMO-SCRIPT.md`.
- Live Sepolia transactions.
- Any independent security audit.
