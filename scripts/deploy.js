const { ethers, network, artifacts } = require('hardhat');
const fs = require('fs');
const path = require('path');

const SEPOLIA_ID = 11155111;
const configPath = path.join(__dirname, '../frontend/app/deployment.json');
const sepoliaCopyPath = path.join(__dirname, '../frontend/app/deployment.sepolia.json');

async function main() {
  const contract = await ethers.deployContract('CertificateRegistry');
  await contract.waitForDeployment();

  const receipt = await contract.deploymentTransaction().wait();
  const address = await contract.getAddress();
  const chainId = Number((await ethers.provider.getNetwork()).chainId);
  const artifact = await artifacts.readArtifact('CertificateRegistry');
  const config = JSON.stringify({ address, chainId, block: receipt.blockNumber, abi: artifact.abi }, null, 2);

  // Writing the frontend config replaces whichever contract the website pointed at.
  fs.writeFileSync(configPath, config);
  // Keep a Sepolia copy so you can switch back with: npm run use:sepolia
  if (chainId === SEPOLIA_ID) fs.writeFileSync(sepoliaCopyPath, config);

  console.log({ address, chainId, block: receipt.blockNumber, network: network.name });
  if (chainId !== SEPOLIA_ID) {
    console.log('\nNote: the website now points at this local contract.');
    console.log('To go back to the shared Sepolia contract, run: npm run use:sepolia');
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
