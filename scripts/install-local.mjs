import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT, copyDirRecursive, getDefaultInstallRoot } from './lib.mjs';

function parseArg(flag) {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : null;
}

const targetId = parseArg('--id');
const installRoot = path.resolve(parseArg('--dir') || getDefaultInstallRoot());
const distRoot = path.join(REPO_ROOT, 'dist');

if (!fs.existsSync(distRoot)) {
  console.error('dist/ not found. Run "npm run build" or "npm run pack" first.');
  process.exit(1);
}

const builtDirs = fs.readdirSync(distRoot, { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => path.join(distRoot, e.name));

if (builtDirs.length === 0) {
  console.error('No built extensions found in dist/. Run "npm run build" first.');
  process.exit(1);
}

fs.mkdirSync(installRoot, { recursive: true });
let installed = 0;

for (const dir of builtDirs) {
  const manifestPath = path.join(dir, 'bare-extension.json');
  if (!fs.existsSync(manifestPath)) continue;
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (targetId && manifest.id !== targetId) continue;

  const dest = path.join(installRoot, manifest.id);
  fs.rmSync(dest, { recursive: true, force: true });
  copyDirRecursive(dir, dest);
  installed++;
  console.log(`[INSTALLED] ${manifest.id}@${manifest.version} -> ${dest}`);
}

if (installed === 0) {
  console.error(targetId ? `Extension "${targetId}" not found in dist/.` : 'Nothing installed.');
  process.exit(1);
}
