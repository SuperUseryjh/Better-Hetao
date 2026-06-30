import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const pkg = JSON.parse(fs.readFileSync(path.resolve(ROOT, 'package.json'), 'utf8'));
const metadata = pkg.userscript ?? {};
const version = pkg.version;

function getVersionStatus(version) {
  return /^\d+\.\d+\.\d+$/.test(version) ? 'pub' : 'perview';
}

const status = getVersionStatus(version);

function buildHeader(meta, version, status) {
  const lines = ['// ==UserScript=='];
  const entries = Object.entries(meta);

  if (!('version' in meta)) {
    entries.unshift(['version', version]);
  }

  const maxKeyLen = Math.max(...entries.map(([key]) => key.length), 0);
  const padWidth = maxKeyLen + 1;

  for (const [key, value] of entries) {
    const pad = ' '.repeat(Math.max(padWidth - key.length, 1));

    if (Array.isArray(value)) {
      for (const item of value) {
        const text = String(item).replace(/\$\{STATUS\}/g, status);
        lines.push(`// @${key}${pad}${text}`);
      }
    } else if (value !== undefined && value !== null) {
      const text = key === 'version' ? version : String(value).replace(/\$\{STATUS\}/g, status);
      lines.push(`// @${key}${pad}${text}`);
    }
  }

  lines.push('// ==/UserScript==');
  return lines.join('\n') + '\n';
}

const header = buildHeader(metadata, version, status);
const bundlePath = path.resolve(ROOT, 'dist/bundle.js');
const outputPath = path.resolve(ROOT, 'dist/HTOJ-better.user.js');

const bundleContent = fs.readFileSync(bundlePath, 'utf8');
fs.writeFileSync(outputPath, header + bundleContent);

console.log(`[generate-userscript] wrote ${outputPath}`);
