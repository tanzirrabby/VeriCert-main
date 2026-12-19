const { expect } = require('chai');
const { ethers } = require('hardhat');

// Helper: SHA-256 of a string, as a bytes32 hex value (same format the website produces).
const hashOf = (text) => ethers.sha256(ethers.toUtf8Bytes(text));

describe('CertificateRegistry', function () {
  let registry, admin, issuer, otherIssuer, stranger;
  let ISSUER_ROLE, DEFAULT_ADMIN_ROLE;
  const original = hashOf('original');
  const modified = hashOf('modified');

  beforeEach(async () => {
    [admin, issuer, otherIssuer, stranger] = await ethers.getSigners();
    registry = await ethers.deployContract('CertificateRegistry');
    await registry.waitForDeployment();
    ISSUER_ROLE = await registry.ISSUER_ROLE();
    DEFAULT_ADMIN_ROLE = await registry.DEFAULT_ADMIN_ROLE();
    await registry.grantRole(ISSUER_ROLE, issuer.address);
  });

  describe('deployment', () => {
    it('gives the deployer both the admin and issuer roles', async () => {
      expect(await registry.hasRole(DEFAULT_ADMIN_ROLE, admin.address)).to.equal(true);
      expect(await registry.hasRole(ISSUER_ROLE, admin.address)).to.equal(true);
    });

    it('gives no roles to other wallets by default', async () => {
      expect(await registry.hasRole(ISSUER_ROLE, stranger.address)).to.equal(false);
      expect(await registry.hasRole(DEFAULT_ADMIN_ROLE, stranger.address)).to.equal(false);
    });
  });

  describe('issuing certificates', () => {
    it('issues a certificate, emits an event and verifies it', async () => {
      await expect(registry.connect(issuer).issueCertificate(original))
        .to.emit(registry, 'CertificateIssued');
      expect(await registry.verifyCertificate(original)).to.equal(true);
      expect((await registry.certificates(original)).issuer).to.equal(issuer.address);
    });

    it('records the issuer, a timestamp and a not-revoked flag', async () => {
      await registry.connect(issuer).issueCertificate(original);
      const record = await registry.certificates(original);
      expect(record.issuer).to.equal(issuer.address);
      expect(record.issuedAt).to.be.greaterThan(0n);
      expect(record.revoked).to.equal(false);
    });

    it('rejects issuance from a wallet without the issuer role', async () => {
      await expect(registry.connect(stranger).issueCertificate(original))
        .to.be.revertedWithCustomError(registry, 'AccessControlUnauthorizedAccount');
      expect(await registry.verifyCertificate(original)).to.equal(false);
    });

    it('rejects a duplicate registration', async () => {
      await registry.issueCertificate(original);
      await expect(registry.issueCertificate(original)).to.be.revertedWith('Already registered');
    });

    it('rejects the zero hash', async () => {
      await expect(registry.issueCertificate(ethers.ZeroHash)).to.be.revertedWith('Invalid hash');
    });

    it('keeps different certificates independent', async () => {
      await registry.connect(issuer).issueCertificate(original);
      await registry.connect(admin).issueCertificate(modified);
      await registry.connect(issuer).revokeCertificate(original);
      expect(await registry.verifyCertificate(original)).to.equal(false);
      expect(await registry.verifyCertificate(modified)).to.equal(true);
    });
  });

  describe('verifying certificates', () => {
    it('does not verify a modified document', async () => {
      await registry.issueCertificate(original);
      expect(await registry.verifyCertificate(modified)).to.equal(false);
    });

    it('does not verify a document that was never registered', async () => {
      expect(await registry.verifyCertificate(hashOf('never registered'))).to.equal(false);
    });

    it('lets anyone read verification results without a transaction', async () => {
      await registry.issueCertificate(original);
      expect(await registry.connect(stranger).verifyCertificate(original)).to.equal(true);
    });

    it('detects a one-character change in the source document', async () => {
      await registry.issueCertificate(hashOf('Degree: BSc. Name: Alice'));
      expect(await registry.verifyCertificate(hashOf('Degree: BSc. Name: Alicf'))).to.equal(false);
    });
  });

  describe('revoking certificates', () => {
    beforeEach(async () => {
      await registry.connect(issuer).issueCertificate(original);
    });

    it('lets the original issuer revoke and emits an event', async () => {
      await expect(registry.connect(issuer).revokeCertificate(original))
        .to.emit(registry, 'CertificateRevoked');
      expect(await registry.verifyCertificate(original)).to.equal(false);
      expect((await registry.certificates(original)).revoked).to.equal(true);
    });

    it('lets the admin revoke a certificate issued by someone else', async () => {
      await registry.connect(admin).revokeCertificate(original);
      expect(await registry.verifyCertificate(original)).to.equal(false);
    });

    it('prevents revoking twice', async () => {
      await registry.connect(issuer).revokeCertificate(original);
      await expect(registry.connect(issuer).revokeCertificate(original))
        .to.be.revertedWith('Already revoked');
    });

    it('blocks a different issuer from revoking', async () => {
      await registry.grantRole(ISSUER_ROLE, otherIssuer.address);
      await expect(registry.connect(otherIssuer).revokeCertificate(original))
        .to.be.revertedWith('Not authorized');
    });

    it('blocks a stranger from revoking', async () => {
      await expect(registry.connect(stranger).revokeCertificate(original))
        .to.be.revertedWith('Not authorized');
      expect(await registry.verifyCertificate(original)).to.equal(true);
    });

    it('rejects revoking a certificate that does not exist', async () => {
      await expect(registry.revokeCertificate(modified)).to.be.revertedWith('Not registered');
    });

    it('does not allow re-registering a revoked certificate', async () => {
      await registry.connect(issuer).revokeCertificate(original);
      await expect(registry.connect(issuer).issueCertificate(original))
        .to.be.revertedWith('Already registered');
    });
  });

  describe('managing issuers', () => {
    it('lets the admin authorize an issuer and emits RoleGranted', async () => {
      await expect(registry.grantRole(ISSUER_ROLE, otherIssuer.address))
        .to.emit(registry, 'RoleGranted');
      await registry.connect(otherIssuer).issueCertificate(original);
      expect(await registry.verifyCertificate(original)).to.equal(true);
    });

    it('stops a removed issuer from issuing new certificates', async () => {
      await registry.revokeRole(ISSUER_ROLE, issuer.address);
      await expect(registry.connect(issuer).issueCertificate(hashOf('new')))
        .to.be.revertedWithCustomError(registry, 'AccessControlUnauthorizedAccount');
    });

    it('keeps certificates valid after their issuer is removed', async () => {
      await registry.connect(issuer).issueCertificate(original);
      await registry.revokeRole(ISSUER_ROLE, issuer.address);
      expect(await registry.verifyCertificate(original)).to.equal(true);
    });

    it('lets the admin revoke after the issuer was removed', async () => {
      await registry.connect(issuer).issueCertificate(original);
      await registry.revokeRole(ISSUER_ROLE, issuer.address);
      await registry.revokeCertificate(original);
      expect(await registry.verifyCertificate(original)).to.equal(false);
    });

    it('stops a removed issuer from revoking their own certificate', async () => {
      await registry.connect(issuer).issueCertificate(original);
      await registry.revokeRole(ISSUER_ROLE, issuer.address);
      await expect(registry.connect(issuer).revokeCertificate(original))
        .to.be.revertedWith('Not authorized');
    });

    it('rejects role grants from non-admins', async () => {
      await expect(registry.connect(stranger).grantRole(ISSUER_ROLE, stranger.address))
        .to.be.revertedWithCustomError(registry, 'AccessControlUnauthorizedAccount');
    });

    it('rejects role removal by non-admins', async () => {
      await expect(registry.connect(stranger).revokeRole(ISSUER_ROLE, issuer.address))
        .to.be.revertedWithCustomError(registry, 'AccessControlUnauthorizedAccount');
    });

    it('does not let an issuer promote themselves to admin', async () => {
      await expect(registry.connect(issuer).grantRole(DEFAULT_ADMIN_ROLE, issuer.address))
        .to.be.revertedWithCustomError(registry, 'AccessControlUnauthorizedAccount');
    });
  });
});
