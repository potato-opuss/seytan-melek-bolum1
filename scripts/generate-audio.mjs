// Sahne metinlerini edge-tts ile seslendirir, süreleri ffprobe ile ölçer,
// VTT altyazılarından kelime zamanlarını çıkarır ve src/timing.json yazar.
// Kullanım: node scripts/generate-audio.mjs [sahneId ...]
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'src/scenes.json'), 'utf8'));
const audioDir = path.join(root, 'public/audio');
fs.mkdirSync(audioDir, {recursive: true});

const only = process.argv.slice(2).map(Number).filter(Boolean);
const timingPath = path.join(root, 'src/timing.json');
const timing = fs.existsSync(timingPath)
  ? JSON.parse(fs.readFileSync(timingPath, 'utf8'))
  : {fps: cfg.fps, padSeconds: cfg.padSeconds, scenes: []};

function tsToSec(s) {
  const m = s.trim().match(/^(?:(\d+):)?(\d+):(\d+)[.,](\d+)$/);
  if (!m) return 0;
  return Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
}

export function parseVtt(vtt) {
  const words = [];
  const blocks = vtt.replace(/\r/g, '').split(/\n\n+/);
  for (const block of blocks) {
    const lines = block.split('\n').filter((l) => l.trim().length > 0);
    const idx = lines.findIndex((l) => l.includes('-->'));
    if (idx === -1) continue;
    const [a, b] = lines[idx].split('-->');
    const start = tsToSec(a);
    const end = tsToSec(b.trim().split(/\s+/)[0]);
    const text = lines
      .slice(idx + 1)
      .join(' ')
      .replace(/<[^>]+>/g, '')
      .trim();
    if (!text) continue;
    const toks = text.split(/\s+/);
    const span = Math.max(end - start, 0.01);
    toks.forEach((t, i) => {
      words.push({
        w: t,
        start: +(start + (span * i) / toks.length).toFixed(3),
        end: +(start + (span * (i + 1)) / toks.length).toFixed(3),
      });
    });
  }
  return words;
}

for (const scene of cfg.scenes) {
  if (only.length && !only.includes(scene.id)) continue;
  const slug = `sahne${scene.id}`;
  const mp3 = path.join(audioDir, `${slug}.mp3`);
  const vtt = path.join(audioDir, `${slug}.vtt`);
  const txt = path.join(os.tmpdir(), `${slug}.txt`);
  fs.writeFileSync(txt, scene.text, 'utf8');

  console.log(`[ses] ${slug} üretiliyor...`);
  execFileSync(
    'edge-tts',
    [
      '--voice',
      cfg.voice,
      `--rate=${cfg.rate}`,
      `--pitch=${cfg.pitch}`,
      '--file',
      txt,
      '--write-media',
      mp3,
      '--write-subtitles',
      vtt,
    ],
    {stdio: ['ignore', 'ignore', 'inherit']},
  );

  const durStr = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3],
    {encoding: 'utf8'},
  ).trim();
  const duration = Number(durStr);
  const padded = +(duration + cfg.padSeconds).toFixed(3);
  const frames = Math.ceil(padded * cfg.fps);
  const words = parseVtt(fs.readFileSync(vtt, 'utf8'));

  const entry = {
    id: scene.id,
    slug,
    env: scene.env,
    name: scene.name,
    mp3: `audio/${slug}.mp3`,
    vtt: `audio/${slug}.vtt`,
    duration: +duration.toFixed(3),
    padded: padded,
    frames,
    start: 0,
    startFrame: 0,
    words,
  };
  const i = timing.scenes.findIndex((s) => s.id === scene.id);
  if (i === -1) timing.scenes.push(entry);
  else timing.scenes[i] = entry;
  console.log(`  ${slug}: ${duration.toFixed(2)}s (+0.3 = ${padded}s) → ${frames} kare, ${words.length} kelime`);
}

timing.scenes.sort((a, b) => a.id - b.id);
let cursor = 0;
for (const s of timing.scenes) {
  s.startFrame = cursor;
  s.start = +(cursor / timing.fps).toFixed(3);
  cursor += s.frames;
}
timing.totalFrames = cursor;
fs.writeFileSync(timingPath, JSON.stringify(timing, null, 2) + '\n');
console.log(`[timing] toplam ${cursor} kare = ${(cursor / timing.fps).toFixed(2)} sn → src/timing.json`);
