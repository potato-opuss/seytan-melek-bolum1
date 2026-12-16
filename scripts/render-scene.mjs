// Tek sahne render yardımcısı: node scripts/render-scene.mjs <sahneNo> [gl]
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const sceneId = Number(process.argv[2] ?? 1);
const gl = process.argv[3] ?? process.env.REMOTION_GL ?? 'swangle';
const outDir = path.join(root, 'out');
fs.mkdirSync(outDir, {recursive: true});
const out = path.join(outDir, `scene${sceneId}.mp4`);
const args = [
  'remotion',
  'render',
  'src/index.ts',
  'Scene',
  out,
  `--props={"sceneId":${sceneId}}`,
  `--gl=${gl}`,
  '--concurrency=1',
];
console.log('> npx', args.join(' '));
execFileSync('npx', args, {cwd: root, stdio: 'inherit'});
console.log('Hazır:', out);
