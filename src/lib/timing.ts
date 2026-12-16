import scenesCfg from '../scenes.json';
import timingJson from '../timing.json';

export type Word = {w: string; start: number; end: number};
export type SceneTiming = {
  id: number;
  slug: string;
  env: 'day' | 'sunset' | 'night';
  name: string;
  mp3: string;
  vtt: string;
  duration: number;
  padded: number;
  frames: number;
  start: number;
  startFrame: number;
  words: Word[];
};

export const FPS: number = timingJson.fps;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const SCENES = timingJson.scenes as SceneTiming[];
export const TOTAL_FRAMES: number = timingJson.totalFrames;
export const SCENE_CFG = scenesCfg.scenes;

const trLower = (s: string) => s.toLocaleLowerCase('tr-TR');
const norm = (s: string) => trLower(s).replace(/[^\p{L}\p{N}]/gu, '');

/** Sahnede geçen kelimenin zamanını bulur. Bulamazsa sahne ortasına düşer ve uyarır. */
export function findWordTime(
  scene: SceneTiming,
  keyword: string,
  occurrence = 1,
  which: 'start' | 'end' = 'start',
): number {
  const k = trLower(keyword);
  const kk = norm(keyword);
  let n = 0;
  for (const w of scene.words) {
    const wl = trLower(w.w);
    const wn = norm(w.w);
    if (wl.includes(k) || (kk.length > 0 && wn.includes(kk))) {
      n++;
      if (n === occurrence) return which === 'start' ? w.start : w.end;
    }
  }
  // ek kelime bazlı arama (ör. "anneler" -> "anneler")
  for (const w of scene.words) {
    if (norm(w.w).startsWith(kk)) {
      n++;
      if (n === occurrence) return which === 'start' ? w.start : w.end;
    }
  }
  console.warn(`[timing] "${keyword}" sahne ${scene.id} içinde bulunamadı`);
  return scene.duration * 0.5;
}

export function getScene(id: number): SceneTiming {
  const s = SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`Sahne bulunamadı: ${id}`);
  return s;
}

export function getSceneConfig(id: number) {
  const s = SCENE_CFG.find((x) => x.id === id);
  if (!s) throw new Error(`Sahne metni bulunamadı: ${id}`);
  return s;
}
