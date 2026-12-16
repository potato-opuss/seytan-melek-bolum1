// Altyazı + kadraj + engel doğrulama: npm run check
// Kural: her altyazı, bahsettiği karakter kadraja girip oturduktan 6 kare sonra başlar,
// karakterin kafası altyazı bölgesinin (ekran yüksekliğinin %62-72'si) üstünde ve engelsizdir.
import {SCENES, SHOTS, TOTAL_FRAMES, PREVIEW_FRAMES, FPS, camAt, subWindow, actorPoints, trackOf, wordsOf, shotAt, occludedProps} from '../src/lib/timeline.ts';
import {screenBounds, segAABB, projectPoint, type CamView, type V3} from '../src/lib/geom.ts';
import {propAABBs} from '../src/world/dioramas.ts';

type Fail = string;
const fails: Fail[] = [];
const rows: string[] = [];

const fail = (id: string, msg: string) => {
  fails.push(`${id}: ${msg}`);
};

// 1) Yapı
let sum = 0;
for (const s of SCENES) {
  if (s.dur !== s.shots.reduce((a, b) => a + b.dur, 0)) fail(`S${s.id}`, 'sahne süresi ≠ plan toplamı');
  if (s.start !== sum) fail(`S${s.id}`, `başlangıç karesi hatalı (${s.start} ≠ ${sum})`);
  let local = 0;
  for (const sh of s.shots) {
    if (sh.start !== local) fail(sh.id, `shot başlangıcı hatalı (${sh.start} ≠ ${local})`);
    local += sh.dur;
  }
  sum += s.dur;
}
if (sum !== TOTAL_FRAMES) fail('TOTAL', `toplam kare ${sum} ≠ ${TOTAL_FRAMES}`);
if (PREVIEW_FRAMES !== 90) fail('PREVIEW', 'preview 90 kare olmalı');
console.log(`Toplam: ${TOTAL_FRAMES} kare = ${(TOTAL_FRAMES / FPS).toFixed(2)} sn | ${SCENES.length} sahne | ${SHOTS.length} plan`);

// 2) Planlar
for (const sh of SHOTS) {
  // kamera lookAt aktörü var mı
  if ('actor' in sh.camera.lookAt && !trackOf(sh, sh.camera.lookAt.actor)) {
    fail(sh.id, `lookAt aktörü yok: ${sh.camera.lookAt.actor}`);
  }
  const win = subWindow(sh);
  if (!sh.sub) {
    rows.push(`${sh.id.padEnd(3)} ${String(sh.dur).padStart(3)}f ${sh.size.padEnd(6)} altyazı yok`);
    continue;
  }
  const words = wordsOf(sh.sub.text);
  if (words.length > 6) fail(sh.id, `altyazı 6 kelimeden uzun (${words.length}): ${sh.sub.text}`);
  if (!win) continue;
  if (win.start < 4) fail(sh.id, `altyazı çok erken başlıyor (${win.start})`);
  if (win.end > sh.dur - 1) fail(sh.id, `altyazı plan dışına taşıyor (${win.start}..${win.end} > ${sh.dur - 1})`);
  const len = win.end - win.start;
  if (len < 20) fail(sh.id, `altyazı çok kısa (${len} kare)`);
  const chars = words.join(' ').length;
  const cps = chars / (len / FPS);
  if (cps > 20) fail(sh.id, `altyazı çok hızlı (${cps.toFixed(1)} karakter/sn)`);

  const tr = trackOf(sh, sh.sub.afterActor);
  if (!tr) {
    fail(sh.id, `altyazı aktörü planda yok: ${sh.sub.afterActor}`);
    continue;
  }
  const isMain = tr.id === 'ali' || tr.id === 'demir';
  const frames = [win.start, win.start + 3, Math.floor((win.start + win.end) / 2), win.end - 1].filter(
    (f, i, a) => f >= 0 && f < sh.dur && a.indexOf(f) === i,
  );
  const boxes = propAABBs(sh.diorama);
  let worstHeadY = 0;
  let worstHeadX = 0;
  let minFrac = 1;
  let maxFrac = 0;
  let bodyMaxY = 0;
  let headMinTop = 1;
  let info = '';
  for (const f of frames) {
    const c = camAt(sh, f);
    const cam: CamView = {pos: c.pos, lookAt: c.lookAt, fov: c.fov};
    const ap = actorPoints(sh, tr, f, c.pos);
    if (ap.st.hidden) {
      fail(sh.id, `altyazı karesi ${f}: ${tr.id} sahnede görünmüyor (hidden)`);
      continue;
    }
    const hb = screenBounds(cam, ap.head);
    const bb = screenBounds(cam, ap.body);
    if (hb.depth < 0.5 || bb.depth < 0.5) {
      fail(sh.id, `kare ${f}: aktör kameranın arkasında/çok yakın (depth ${hb.depth.toFixed(2)})`);
      continue;
    }
    worstHeadY = Math.max(worstHeadY, hb.maxY);
    worstHeadX = Math.max(worstHeadX, Math.abs((hb.minX + hb.maxX) / 2 - 0.5) * 2);
    headMinTop = Math.min(headMinTop, hb.minY);
    bodyMaxY = Math.max(bodyMaxY, bb.maxY);
    const headFrac = hb.maxY - hb.minY;
    const bodyFrac = bb.maxY - bb.minY;
    minFrac = Math.min(minFrac, sh.size === 'close' ? headFrac : bodyFrac);
    maxFrac = Math.max(maxFrac, sh.size === 'close' ? headFrac : bodyFrac);

    // kafa altyazı bölgesinin üstünde + kadraj içinde
    if (hb.minX < 0.05 || hb.maxX > 0.95) fail(sh.id, `kare ${f}: kafa yatayda kadraj dışı (x ${hb.minX.toFixed(2)}..${hb.maxX.toFixed(2)})`);
    if (hb.minY < 0.03) fail(sh.id, `kare ${f}: kafa üstten kesiliyor (y ${hb.minY.toFixed(2)})`);
    if (hb.maxY > 0.6) fail(sh.id, `kare ${f}: kafa altyazı bölgesine giriyor (alt y ${hb.maxY.toFixed(2)} > 0.60)`);
    if (isMain) {
      const cx = (hb.minX + hb.maxX) / 2;
      if (cx < 0.2 || cx > 0.8) fail(sh.id, `kare ${f}: ana karakter orta üçte birde değil (x ${cx.toFixed(2)})`);
    }
    if (sh.size === 'close') {
      if (headFrac < 0.26) fail(sh.id, `kare ${f}: yakın çekim çok uzak (kafa %${(headFrac * 100).toFixed(0)})`);
      if (headFrac > 0.6) fail(sh.id, `kare ${f}: yakın çekim çok yakın (kafa %${(headFrac * 100).toFixed(0)})`);
    } else if (sh.size === 'medium') {
      if (bodyFrac < 0.3 || bodyFrac > 0.76) fail(sh.id, `kare ${f}: orta plan boyutu dışında (gövde %${(bodyFrac * 100).toFixed(0)})`);
      if (bb.minY < 0.02 || bb.maxY > 0.92) fail(sh.id, `kare ${f}: gövde kadraj dışı (y ${bb.minY.toFixed(2)}..${bb.maxY.toFixed(2)})`);
      if (bb.minX < 0.02 || bb.maxX > 0.98) fail(sh.id, `kare ${f}: gövde yatayda kadraj dışı (x ${bb.minX.toFixed(2)}..${bb.maxX.toFixed(2)})`);
    } else if (sh.size === 'wide') {
      if (bodyFrac < 0.12 || bodyFrac > 0.4) fail(sh.id, `kare ${f}: geniş plan boyutu dışında (gövde %${(bodyFrac * 100).toFixed(0)})`);
      if (bb.minY < 0.02 || bb.maxY > 0.92) fail(sh.id, `kare ${f}: gövde kadraj dışı (y ${bb.minY.toFixed(2)}..${bb.maxY.toFixed(2)})`);
    }
    // engel (kamera → kafa)
    for (const b of boxes) {
      const t = segAABB(c.pos, ap.headCenter, b);
      if (t !== null && t < 0.97) fail(sh.id, `kare ${f}: ${b.id} kamera ile ${tr.id} arasında (t=${t.toFixed(2)})`);
    }
    // render ile aynı gizleme mantığı
    const hid = occludedProps(sh, f);
    if (hid.size > 0) info = ` | gizlenen: ${[...hid].join(',')}`;
  }
  const frac = sh.size === 'close' ? `kafa %${(minFrac * 100).toFixed(0)}-${(maxFrac * 100).toFixed(0)}` : `gövde %${(minFrac * 100).toFixed(0)}-${(maxFrac * 100).toFixed(0)}`;
  rows.push(
    `${sh.id.padEnd(3)} ${String(sh.dur).padStart(3)}f ${sh.size.padEnd(6)} altyazı ${String(win.start).padStart(2)}..${String(win.end).padStart(2)} ${chars}c ${cps.toFixed(1)}c/s kafaAltY≤${worstHeadY.toFixed(2)} kafaÜstY≥${headMinTop.toFixed(2)} merkez±${worstHeadX.toFixed(2)} ${frac} gövdeAlt≤${bodyMaxY.toFixed(2)}${info}`,
  );
}

// 3) Altyazı çakışması (aynı anda tek blok)
const blocks = SHOTS.flatMap((sh) => {
  const w = subWindow(sh);
  return sh.sub && w ? [{id: sh.id, a: sh.absStart + w.start, b: sh.absStart + w.end, text: sh.sub.text}] : [];
}).sort((x, y) => x.a - y.a);
for (let i = 1; i < blocks.length; i++) {
  if (blocks[i].a < blocks[i - 1].b) fail(blocks[i].id, `altyazı çakışması: ${blocks[i - 1].id} ile`);
}

// 4) İlk kare ve preview kapsamı
const first = shotAt(0);
if (first.shot.id !== '1A') fail('START', `ilk plan 1A değil (${first.shot.id})`);
const last = shotAt(TOTAL_FRAMES - 1);
if (last.shot.id !== '8B') fail('END', `son plan 8B değil (${last.shot.id})`);

console.log('');
for (const r of rows) console.log(r);

const warn = (msg: string) => console.log(`  ! ${msg}`);
void warn;
void projectPoint;
void ([] as V3[]);

if (fails.length) {
  console.log(`\nHATA (${fails.length}):`);
  for (const f of fails) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log('\n✓ Tüm kontroller geçti.');
