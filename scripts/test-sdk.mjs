import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { REPO_ROOT } from './lib.mjs';

const node = process.execPath;
const tempId = 'test-sdk-sample';
const tempExtDir = path.join(REPO_ROOT, 'extensions', tempId);
const tempInstallDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bare-ide-ext-install-'));

try {
  // 1. Scaffold a new extension from template
  execFileSync(node, ['scripts/new-extension.mjs', tempId, 'Test SDK Sample'], { cwd: REPO_ROOT, stdio: 'inherit' });
  assert.ok(fs.existsSync(path.join(tempExtDir, 'bare-extension.json')));

  // 2. Validate template + examples + scaffolded extension
  execFileSync(node, ['scripts/validate.mjs'], { cwd: REPO_ROOT, stdio: 'inherit' });

  // 3. Build and pack .barex.zip
  execFileSync(node, ['scripts/build-pack.mjs'], { cwd: REPO_ROOT, stdio: 'inherit' });
  const zipPath = path.join(REPO_ROOT, 'dist', `${tempId}-1.0.0.barex.zip`);
  assert.ok(fs.existsSync(zipPath), 'Expected packed .barex.zip to exist');

  // 4. Verify inlined iconSvg in built manifest
  const builtManifest = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'dist', `${tempId}-1.0.0`, 'bare-extension.json'), 'utf8')
  );
  assert.ok(builtManifest.iconSvg && builtManifest.iconSvg.includes('<svg'), 'Expected inlined iconSvg');

  // 5. Install into temp Bare-IDE extensions directory
  execFileSync(node, ['scripts/install-local.mjs', '--id', tempId, '--dir', tempInstallDir], {
    cwd: REPO_ROOT,
    stdio: 'inherit',
  });
  assert.ok(fs.existsSync(path.join(tempInstallDir, tempId, 'bare-extension.json')));
  assert.ok(fs.existsSync(path.join(tempInstallDir, tempId, 'index.js')));

  console.log('\n[PASS] Bare-IDE Extensions SDK end-to-end test succeeded.');
} finally {
  fs.rmSync(tempExtDir, { recursive: true, force: true });
  fs.rmSync(path.join(REPO_ROOT, 'dist', `${tempId}-1.0.0`), { recursive: true, force: true });
  fs.rmSync(path.join(REPO_ROOT, 'dist', `${tempId}-1.0.0.barex.zip`), { force: true });
  fs.rmSync(tempInstallDir, { recursive: true, force: true });
}
