import path from 'node:path';
import { REPO_ROOT, discoverExtensionDirs, validateExtensionDir } from './lib.mjs';

const dirs = discoverExtensionDirs(REPO_ROOT, { includeTemplate: true });
if (dirs.length === 0) {
  console.error('No extensions found to validate.');
  process.exit(1);
}

let failed = 0;
for (const dir of dirs) {
  const rel = path.relative(REPO_ROOT, dir);
  const res = validateExtensionDir(dir);
  if (res.ok) {
    console.log(`[OK] ${rel} (${res.manifest.id}@${res.manifest.version})`);
  } else {
    failed++;
    console.error(`[FAIL] ${rel}:`);
    for (const err of res.errors) {
      console.error(`  - ${err}`);
    }
  }
}

if (failed > 0) {
  process.exit(1);
}
console.log(`Validated ${dirs.length} extension(s) with 0 errors.`);
