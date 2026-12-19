// Points the website back at the shared Sepolia deployment.
// Usage: npm run use:sepolia
const fs = require('fs');
const path = require('path');

const source = path.join(__dirname, '../frontend/app/deployment.sepolia.json');
const target = path.join(__dirname, '../frontend/app/deployment.json');

if (!fs.existsSync(source)) {
  console.error('frontend/app/deployment.sepolia.json is missing.');
  process.exit(1);
}
fs.copyFileSync(source, target);
const { address, chainId } = JSON.parse(fs.readFileSync(target, 'utf8'));
console.log(`Website now points at ${address} (chain ${chainId}).`);
