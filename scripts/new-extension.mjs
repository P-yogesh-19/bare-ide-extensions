import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT, copyDirRecursive } from './lib.mjs';

const rawId = process.argv[2];
if (!rawId) {
  console.error('Usage: npm run new <extension-id> [Display Name]');
  process.exit(1);
}

const id = rawId.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
if (!id) {
  console.error('Invalid extension ID.');
  process.exit(1);
}

const displayName = process.argv.slice(3).join(' ').trim() ||
  id.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

const targetDir = path.join(REPO_ROOT, 'extensions', id);
if (fs.existsSync(targetDir)) {
  console.error(`Extension directory already exists: ${targetDir}`);
  process.exit(1);
}

copyDirRecursive(path.join(REPO_ROOT, 'template'), targetDir);

const manifestPath = path.join(targetDir, 'bare-extension.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
manifest.id = id;
manifest.name = displayName;
manifest.openCommandId = `bare.ext.${id}.open`;
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

const indexPath = path.join(targetDir, 'index.js');
const indexSrc = fs.readFileSync(indexPath, 'utf8').replace('Hello Bare-IDE Extension', displayName);
fs.writeFileSync(indexPath, indexSrc, 'utf8');

console.log(`Created new extension "${displayName}" at extensions/${id}/`);
console.log('Next steps:');
console.log(`  1. Edit extensions/${id}/bare-extension.json and extensions/${id}/index.js`);
console.log('  2. npm run validate');
console.log('  3. npm run pack');
console.log('  4. npm run install:local');
