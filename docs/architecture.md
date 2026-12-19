# VeriCert — System Architecture

## 1. Introduction

VeriCert is a blockchain-based academic credential verification prototype that combines cryptographic document hashing, smart contracts and a web-based user interface to support transparent and tamper-evident credential verification.

## 2. Architecture Overview

The VeriCert system consists of five major components:

- Frontend presentation layer.
- Cryptographic hashing layer.
- Wallet integration layer.
- Smart contract layer.
- Blockchain network layer.

These components work together to support certificate registration, verification, revocation and issuer management.

## 3. System Components

### 3.1 Frontend Layer

The frontend is developed using Next.js, JavaScript and CSS.

Its responsibilities include:

- Providing a user-friendly interface.
- Allowing users to select certificate files.
- Displaying document fingerprints.
- Connecting Ethereum wallets.
- Displaying certificate verification results.
- Providing issuer and administrator controls.
- Displaying blockchain activity.

### 3.2 Cryptographic Hashing Layer

VeriCert uses the SHA-256 hashing algorithm to generate a 256-bit digital fingerprint of a certificate.

The fingerprint is generated locally in the user's browser. The original certificate is not stored on the blockchain by the application.

Any modification to the original file is expected to produce a different fingerprint.

### 3.3 Wallet Integration Layer

MetaMask provides wallet connectivity and transaction signing.

Its responsibilities include:

- Connecting Ethereum wallet accounts.
- Identifying the connected wallet address.
- Signing blockchain transactions.
- Confirming certificate registration and revocation.
- Confirming administrative operations.

### 3.4 Smart Contract Layer

The CertificateRegistry smart contract is developed using Solidity.

Its primary responsibilities include:

- Registering certificate fingerprints.
- Maintaining certificate records.
- Tracking issuer addresses.
- Managing certificate revocation.
- Enforcing role-based access control.
- Recording blockchain events.

### 3.5 Blockchain Network Layer

The smart contract is deployed on the Ethereum Sepolia test network.

| Network Property | Value |
|---|---|
| Network | Ethereum Sepolia |
| Chain ID | 11155111 |
| Currency | Sepolia ETH |
| Contract Address | `0x33361728406A39c4C2964DfC80F000d4158C7679` |
| RPC Provider | PublicNode |
| Blockchain Explorer | Sepolia Etherscan |

## 4. System Architecture Diagram

```mermaid
flowchart TD
    A[User / Issuer / Administrator] --> B[Next.js Frontend]
    B --> C[Local SHA-256 Hashing]
    C --> B
    B --> D[MetaMask Wallet]
    B --> E[Sepolia RPC Provider]
    D --> F[CertificateRegistry Smart Contract]
    E --> F
    F --> G[Ethereum Sepolia Blockchain]
    G --> H[Blockchain Records and Events]
    H --> E
```

## 5. Certificate Registration Workflow

1. An authorized issuer connects a MetaMask wallet.
2. The issuer selects a certificate file.
3. The frontend generates a SHA-256 fingerprint.
4. The issuer initiates a registration transaction.
5. MetaMask requests transaction confirmation.
6. The smart contract validates the issuer's permissions.
7. The certificate fingerprint and associated record are registered on the blockchain.
8. The application displays the transaction result.

## 6. Certificate Verification Workflow

1. The user selects a certificate file.
2. The browser calculates its SHA-256 fingerprint.
3. The frontend queries the deployed smart contract.
4. The smart contract returns the relevant certificate information.
5. The application displays the verification status.

Possible verification results include:

- Registered and valid.
- Not registered.
- Revoked.

Read-only verification does not require a blockchain write transaction.

## 7. Certificate Revocation Workflow

1. An appropriately authorized wallet connects to the application.
2. The registered certificate is selected.
3. A revocation transaction is initiated.
4. MetaMask requests confirmation.
5. The smart contract checks the required permissions.
6. The certificate record is updated to revoked status.
7. Subsequent verification displays the revoked status.

## 8. Access Control Architecture

| User Role | Responsibility |
|---|---|
| Administrator | Manage issuer permissions and authorized administrative operations |
| Authorized Issuer | Register certificates and perform permitted operations |
| Verifier | Verify certificate fingerprints |
| Unauthorized User | Access public verification functionality without issuance permissions |

Role-based access control helps prevent unauthorized certificate registration.

Removing issuer permissions does not automatically revoke previously registered certificates.

## 9. Data Storage Architecture

The blockchain registry maintains certificate-related information such as:

- SHA-256 document fingerprint.
- Issuer wallet address.
- Registration timestamp.
- Revocation status.

Original certificate files are not stored on-chain by the application.

IPFS integration is not currently confirmed.

## 10. Deployment Architecture

The VeriCert frontend is hosted on Vercel, while the smart contract operates independently on Ethereum Sepolia.

GitHub provides source code management and team collaboration.

The deployment workflow consists of:

1. Developing and testing the application locally.
2. Compiling Solidity smart contracts using Hardhat.
3. Deploying the smart contract to Sepolia.
4. Configuring the frontend with the deployed contract information.
5. Committing application code to GitHub.
6. Deploying the frontend through Vercel.

## 11. Technology Stack

| Technology | Architectural Purpose |
|---|---|
| Next.js | Web application framework |
| JavaScript | Frontend application logic |
| CSS | User interface styling |
| SHA-256 | Document fingerprint generation |
| Solidity | Smart contract implementation |
| Hardhat | Blockchain development and testing |
| MetaMask | Wallet connectivity and transaction signing |
| Ethereum Sepolia | Blockchain infrastructure |
| GitHub | Source code management |
| Vercel | Frontend hosting |
| Etherscan | Blockchain transaction exploration |

## 12. Architectural Advantages

- Separation of frontend and blockchain components.
- Transparent blockchain transaction records.
- Cryptographic document integrity verification.
- Role-based certificate management.
- Reduced exposure of original academic documents.
- Independent verification of registered document fingerprints.

## 13. Architectural Limitations

- Dependence on blockchain network and RPC availability.
- Blockchain write operations require testnet ETH.
- Exact-file matching is required for verification.
- Dependence on trusted administrators and authorized issuers.
- Limited institutional identity verification.
- No confirmed independent smart contract security audit.
- Testnet infrastructure is not intended for production credential management.

## 14. Future Architecture Improvements

- Institutional identity management.
- QR-code-based certificate verification.
- Decentralized identifiers.
- Verifiable credentials.
- Multi-signature administrator controls.
- Automated testing and deployment pipelines.
- Privacy-preserving credential verification.
- Production blockchain infrastructure.

## 15. Conclusion

VeriCert demonstrates how modern web technologies, cryptographic hashing and Ethereum smart contracts can be integrated to support academic credential integrity verification.

Its modular architecture provides a foundation for future development and institutional integration.

---

**VeriCert — Trust the record. Verify the document.**

Developed by Team 23.
