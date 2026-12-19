# VeriCert — Security and Privacy Policy

## 1. Introduction

VeriCert is a blockchain-based academic credential verification prototype designed to improve document integrity, transparency and accountability through cryptographic hashing and smart contract access control.

This document describes the security mechanisms, privacy considerations and limitations of the system.

## 2. Cryptographic Security

VeriCert uses the SHA-256 hashing algorithm to generate a unique digital fingerprint for each certificate.

- SHA-256 produces a 256-bit hash.
- Document fingerprints are generated locally in the browser.
- Modifying a certificate changes its digital fingerprint.
- Verification compares the generated fingerprint against the registered blockchain record.
- The original certificate is not stored on the blockchain by the application.

## 3. Blockchain Security

VeriCert operates on the Ethereum Sepolia test network.

Blockchain technology provides:

- Tamper-evident transaction records.
- Transparent certificate registration history.
- Traceable certificate revocation.
- Auditable issuer permission changes.
- Decentralized transaction validation.

Blockchain records cannot normally be altered retroactively, but certificate validity can be updated through authorized smart contract operations.

## 4. Role-Based Access Control

VeriCert implements role-based permissions to restrict sensitive operations.

| Role | Permissions |
|---|---|
| Administrator | Manage issuer permissions and perform authorized administrative operations |
| Authorized Issuer | Register certificates and perform permitted revocation operations |
| Verifier | Check certificate validity |
| Unauthorized User | Cannot register certificates |

Removing issuer permissions prevents the affected wallet from issuing new certificates.

## 5. Wallet Security

MetaMask is used to authenticate wallets and sign blockchain transactions.

Users must follow these security practices:

- Never disclose private keys or recovery phrases.
- Never upload wallet credentials to GitHub.
- Review transaction details before confirming.
- Confirm that the selected network is Sepolia.
- Use dedicated testnet wallets.
- Never use real cryptocurrency for prototype testing.
- Replace compromised wallet credentials and transfer administrative permissions to a secure wallet.

## 6. Data Privacy

VeriCert is designed to minimize the exposure of academic documents.

- Certificate hashing occurs locally in the browser.
- Original academic documents are not uploaded to the blockchain by the application.
- Only fictional certificates should be used for demonstrations.
- Personal student information must not be published in the repository.
- Public blockchain records may expose wallet addresses, document fingerprints and transaction metadata.

Document hashing alone does not guarantee complete anonymity or privacy.

## 7. Environment Variable Protection

Sensitive configuration files must remain excluded from version control.

Protected files include:

- `.env`
- `.env.local`
- Wallet private keys
- Secret API credentials
- Recovery phrases

Public frontend environment variables must not contain confidential information.

## 8. Dependency Security

VeriCert uses npm dependency auditing to identify known software vulnerabilities.

Recommended security checks include:

`npm audit`

`npm run build`

The frontend dependency audit (`npm audit` in `frontend/`) reports zero known vulnerabilities.

The root `npm audit` reports advisories in development-only tooling (the Hardhat toolchain and its transitive packages). These packages are used to compile, test and deploy on a developer machine. They are not part of the website that users visit and are not deployed on-chain.

One advisory concerns `@openzeppelin/contracts` 5.2.0: an out-of-bounds read in the `Bytes.lastIndexOf` helper. VeriCert imports only `AccessControl` and does not use that helper, so the contract is not affected. The version is intentionally pinned to match the contract already deployed on Sepolia. A future redeployment should upgrade to a patched release (5.4.0 or newer) and re-run the test suite.

An audit result does not guarantee that the application is completely secure. Regular dependency reviews and security testing remain necessary.

## 9. Security Testing

The following security-related scenarios were tested during project development:

| Test Scenario | Reported Result |
|---|---|
| Modified certificate detection | Passed |
| Unauthorized issuer registration rejection | Passed |
| Administrator issuer authorization | Passed |
| Issuer permission removal | Passed |
| Certificate revocation | Passed |
| Revoked certificate verification | Passed |
| Sensitive environment file exclusion | Passed |

## 10. Vulnerability Reporting

If a security vulnerability is discovered, report it privately to the project administrator.

The report should include:

- Description of the vulnerability.
- Affected component.
- Steps to reproduce the issue.
- Potential security impact.
- Suggested solution, if available.

Do not publish sensitive credentials or exploitable security details in public GitHub issues.

## 11. Security Limitations

- VeriCert is an academic testnet prototype.
- The smart contract has not undergone an independent professional security audit.
- Administrator wallet security remains essential.
- Blockchain registration does not independently prove the authenticity of an academic qualification.
- Verification depends on an exact match with the registered document fingerprint.
- Network and RPC availability may affect application functionality.

## 12. Future Security Improvements

- Multi-signature administrator wallets.
- Institutional identity verification.
- Automated dependency monitoring.
- Continuous integration security checks.
- Independent smart contract auditing.
- Improved privacy-preserving credential verification.
- Formal incident response procedures.

## 13. Disclaimer

VeriCert is developed for academic and educational purposes. It should not be used as an official credential verification service without further security assessments, institutional approval and production infrastructure.

---

**VeriCert — Trust the record. Verify the document.**

Developed by Team 23.
