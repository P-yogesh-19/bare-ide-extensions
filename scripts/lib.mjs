import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const REQUIRED_FIELDS = [
  'id',
  'name',
  'version',
  'publisher',
  'shortDescription',
  'description',
  'entry',
  'features',
  'supportedBoards',
  'permissions',
];

export function discoverExtensionDirs(root = REPO_ROOT, { includeTemplate = false } = {}) {
  const dirs = [];
  if (includeTemplate) {
    const tpl = path.join(root, 'template');
    if (fs.existsSync(path.join(tpl, 'bare-extension.json'))) {
      dirs.push(tpl);
    }
  }
  for (const parent of ['examples', 'extensions']) {
    const base = path.join(root, parent);
    if (!fs.existsSync(base)) continue;
    for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const candidate = path.join(base, entry.name);
      if (fs.existsSync(path.join(candidate, 'bare-extension.json'))) {
        dirs.push(candidate);
      }
    }
  }
  return dirs;
}

export function validateExtensionDir(dir) {
  const errors = [];
  const manifestPath = path.join(dir, 'bare-extension.json');
  if (!fs.existsSync(manifestPath)) {
    return { ok: false, errors: [`Missing bare-extension.json in ${dir}`], manifest: null };
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    return { ok: false, errors: [`Invalid JSON in ${manifestPath}: ${err.message}`], manifest: null };
  }

  for (const field of REQUIRED_FIELDS) {
    if (manifest[field] === undefined || manifest[field] === null || manifest[field] === '') {
      errors.push(`Missing required field "${field}"`);
    }
  }

  if (manifest.id && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(manifest.id)) {
    errors.push(`Invalid id "${manifest.id}": use lowercase kebab-case (e.g. my-extension)`);
  }

  if (manifest.version && !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(manifest.version)) {
    errors.push(`Invalid semver version "${manifest.version}"`);
  }

  for (const arrField of ['features', 'supportedBoards', 'permissions']) {
    if (manifest[arrField] && !Array.isArray(manifest[arrField])) {
      errors.push(`"${arrField}" must be an array of strings`);
    }
  }

  if (manifest.entry && !fs.existsSync(path.join(dir, manifest.entry))) {
    errors.push(`Entry file not found: ${manifest.entry}`);
  }

  if (manifest.styles && !fs.existsSync(path.join(dir, manifest.styles))) {
    errors.push(`Styles file not found: ${manifest.styles}`);
  }

  if (manifest.icon) {
    const iconPath = path.join(dir, manifest.icon);
    if (!fs.existsSync(iconPath)) {
      errors.push(`Icon file not found: ${manifest.icon}`);
    } else if (manifest.icon.endsWith('.svg')) {
      const svg = fs.readFileSync(iconPath, 'utf8');
      if (!svg.includes('<svg')) {
        errors.push(`Icon file "${manifest.icon}" does not contain a valid <svg> element`);
      }
    }
  } else if (!manifest.iconSvg) {
    errors.push('Provide either "icon" (path to SVG) or inline "iconSvg"');
  }

  return { ok: errors.length === 0, errors, manifest };
}

export function getDefaultInstallRoot() {
  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    return path.join(localAppData, 'Bare-IDE', 'extensions');
  }
  return path.join(os.homedir(), '.bare-ide', 'extensions');
}

export function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}
