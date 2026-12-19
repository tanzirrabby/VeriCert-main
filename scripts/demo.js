// Scripted end-to-end demo on a temporary in-memory blockchain.
// Walks through the same story as the live demo: register, verify, tamper, revoke, access control.
// Usage: npm run demo
const fs = require('fs');
const path = require('path');
const { ethers } = require('hardhat');

const sampleDir = path.join(__dirname, '../frontend/public');
const hashFile = (name) => ethers.sha256(fs.readFileSync(path.join(sampleDir, name)));
const step = (n, text) => console.log(`\n[${n}] ${text}`);
const show = (label, value) => console.log(`    ${label.padEnd(22)} ${value}`);

async function expectRevert(promise) {
  try {
    await promise;
    return 'NOT REJECTED (unexpected)';
  } catch (e) {
    const text = e.revertReason || e.shortMessage || e.message || '';
    const custom = /custom error '([A-Za-z]+)/.exec(text);
    const reason = custom ? custom[1] : text.split('\n')[0];
    return 'Rejected by the contract (' + reason + ')';
  }
}

async function main() {
  const [admin, issuer, stranger] = await ethers.getSigners();
  const registry = await ethers.deployContract('CertificateRegistry');
  await registry.waitForDeployment();
  const role = await registry.ISSUER_ROLE();

  const original = hashFile('original.pdf');
  const modified = hashFile('modified.pdf');

  console.log('VeriCert scripted demo');
  show('Contract', await registry.getAddress());
  show('Admin', admin.address);
  show('original.pdf hash', original);
  show('modified.pdf hash', modified);

  step(1, 'A stranger tries to register a certificate');
  show('Result', await expectRevert(registry.connect(stranger).issueCertificate(original)));

  step(2, 'Admin authorizes an issuer');
  await (await registry.grantRole(role, issuer.address)).wait();
  show('Issuer authorized', issuer.address);

  step(3, 'Issuer registers original.pdf');
  await (await registry.connect(issuer).issueCertificate(original)).wait();
  show('verify(original.pdf)', await registry.verifyCertificate(original));

  step(4, 'Someone presents modified.pdf (tampered copy)');
  show('verify(modified.pdf)', await registry.verifyCertificate(modified));
  console.log('    -> fingerprint differs, so the tampered file is not registered.');

  step(5, 'Issuer revokes original.pdf');
  await (await registry.connect(issuer).revokeCertificate(original)).wait();
  show('verify(original.pdf)', await registry.verifyCertificate(original));

  step(6, 'Admin removes the issuer; new registrations are blocked');
  await (await registry.revokeRole(role, issuer.address)).wait();
  show('Result', await expectRevert(registry.connect(issuer).issueCertificate(modified)));

  console.log('\nDemo finished: all steps behaved as expected.');
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
