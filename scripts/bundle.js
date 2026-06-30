import * as esbuild from 'esbuild';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

await esbuild.build({
  entryPoints: [path.resolve(ROOT, 'dist/main.js')],
  bundle: true,
  outfile: path.resolve(ROOT, 'dist/bundle.js'),
  format: 'iife',
  target: 'es2020',
  platform: 'browser',
});

console.log('[bundle] wrote dist/bundle.js');
