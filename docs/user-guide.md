# VeriCert User Guide

## 1. Introduction

VeriCert is a blockchain-based academic credential verification prototype that uses Ethereum, Solidity, Next.js and SHA-256 hashing to register and verify digital certificates.

## 2. Requirements

- A modern web browser such as Google Chrome.
- MetaMask wallet for blockchain transactions.
- Ethereum Sepolia test network.
- Sepolia test ETH for issuer and administrator transactions.
- A sample PDF certificate.

## 3. Connecting MetaMask

1. Open the VeriCert website.
2. Click **Connect wallet**.
3. Approve the connection in MetaMask.
4. Select the Sepolia test network.
5. Confirm that the correct wallet is connected.

After connecting, a badge beside the wallet button shows your role (Administrator, Issuer or Verifier). If your wallet is on another network, a banner offers a **Switch network** button.

## 4. Registering a Certificate

Only authorized issuers can register certificates.

1. Click **Choose File**.
2. Select a sample PDF certificate.
3. Wait for the SHA-256 fingerprint to appear.
4. Click **Register certificate**.
5. Confirm the transaction in MetaMask.
6. Wait for blockchain confirmation.

## 5. Verifying a Certificate

1. Open the VeriCert website.
2. Select the PDF certificate. No wallet is needed to verify. To try the system without a file, press **Original** or **Modified copy** under the file picker to load a sample.
3. Click **Verify document**.
4. Review the verification result.

Possible results:

- **Registered and valid:** The document fingerprint matches an active blockchain record.
- **Not registered:** No matching certificate fingerprint exists.
- **Revoked:** The certificate has been invalidated.

## 6. Revoking a Certificate

1. Connect a wallet with the required revocation permissions.
2. Select the previously registered certificate.
3. Click **Revoke certificate**.
4. Confirm the transaction in MetaMask.
5. Verify the certificate again to check its updated status.

## 7. Administrator Functions

The administrator can manage issuer permissions.

### Authorize an Issuer

1. Connect the administrator wallet.
2. Enter the issuer's Ethereum wallet address.
3. Click **Authorize issuer**.
4. Confirm the transaction.

### Remove an Issuer

1. Enter the authorized issuer's wallet address.
2. Click **Remove issuer**.
3. Confirm the transaction.

Removing issuer permissions prevents future certificate registration but does not automatically revoke previously registered certificates.

## 8. Blockchain Activity

The **Blockchain activity** section lists recent certificate registrations, revocations and issuer permission changes, with links to Etherscan. It refreshes automatically every 30 seconds, and you can click **Refresh history** at any time. It scans the most recent 10,000 blocks; older events remain visible on Etherscan.

## 9. Security and Privacy

- Never share wallet private keys or recovery phrases.
- Use fictional certificates for testing.
- Document fingerprints are generated locally using SHA-256.
- Do not use real student information in this prototype.
- Use Sepolia test ETH rather than real cryptocurrency.

## 10. Limitations

VeriCert is an academic prototype. It verifies exact-file fingerprints against blockchain records but does not independently establish the authenticity of the underlying academic qualification.

Even a small modification to a registered PDF can produce a different fingerprint.

## 11. Conclusion

VeriCert demonstrates how blockchain technology can support transparent, tamper-evident academic credential verification through document hashing, access control and blockchain records.
