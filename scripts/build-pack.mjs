import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT, copyDirRecursive, discoverExtensionDirs, validateExtensionDir } from './lib.mjs';

const buildOnly = process.argv.includes('--build-only');
const distRoot = path.join(REPO_ROOT, 'dist');
fs.mkdirSync(distRoot, { recursive: true });

const dirs = discoverExtensionDirs(REPO_ROOT, { includeTemplate: false });
if (dirs.length === 0) {
  console.log('No extensions in examples/ or extensions/ to build.');
  process.exit(0);
}

for (const dir of dirs) {
  const res = validateExtensionDir(dir);
  if (!res.ok) {
    console.error(`Validation failed for ${dir}:`);
    res.errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }

  const m = res.manifest;
  const outName = `${m.id}-${m.version}`;
  const outDir = path.join(distRoot, outName);
  fs.rmSync(outDir, { recursive: true, force: true });
  copyDirRecursive(dir, outDir);

  // Inline SVG icon so Bare-IDE UI can render iconSvg directly from bare-extension.json
  if (m.icon && m.icon.endsWith('.svg') && !m.iconSvg) {
    const svgPath = path.join(outDir, m.icon);
    const compiledManifest = { ...m, iconSvg: fs.readFileSync(svgPath, 'utf8').trim() };
    fs.writeFileSync(path.join(outDir, 'bare-extension.json'), JSON.stringify(compiledManifest, null, 2) + '\n', 'utf8');
  }

  console.log(`[BUILT] dist/${outName}/`);

  if (!buildOnly) {
    const zipPath = path.join(distRoot, `${outName}.barex.zip`);
    fs.rmSync(zipPath, { force: true });
    if (process.platform === 'win32') {
      execFileSync(
        'powershell.exe',
        ['-NoProfile', '-Command', `$ProgressPreference = 'SilentlyContinue'; Compress-Archive -Path '${outDir}\\*' -DestinationPath '${zipPath}' -Force`],
        { stdio: 'inherit' }
      );
    } else {
      execFileSync('zip', ['-r', '-q', zipPath, '.'], { cwd: outDir, stdio: 'inherit' });
    }
    console.log(`[PACKED] dist/${outName}.barex.zip`);
  }
}
