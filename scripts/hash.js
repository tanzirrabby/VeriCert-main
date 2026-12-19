// Prints the SHA-256 fingerprint of a file, in the same format the website uses.
// Usage: npm run hash -- frontend/public/original.pdf
const fs = require('fs');
const crypto = require('crypto');

const file = process.argv[2];
if (!file) {
  console.error('Usage: npm run hash -- <path-to-file>');
  process.exit(1);
}
if (!fs.existsSync(file)) {
  console.error(`File not found: ${file}`);
  process.exit(1);
}
const digest = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
console.log('0x' + digest);
