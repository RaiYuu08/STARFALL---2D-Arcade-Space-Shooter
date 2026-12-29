import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'node_modules', 'phaser', 'dist', 'phaser.esm.min.js');
const targetDir = path.join(root, 'vendor');
const target = path.join(targetDir, 'phaser.esm.min.js');

if (!fs.existsSync(source)) {
  console.error('Phaser was not found. Run "npm install" first.');
  process.exit(1);
}

fs.mkdirSync(targetDir, { recursive: true });
fs.copyFileSync(source, target);

const built = fs.readFileSync(target, 'utf8');
if (!/export\s*\{/.test(built)) {
  console.error('The vendored Phaser build does not look like an ES module.');
  process.exit(1);
}

const size = `${(fs.statSync(target).size / 1024 / 1024).toFixed(2)} MB`;
console.log(`Vendored Phaser 3.90 ESM build to vendor/phaser.esm.min.js (${size})`);