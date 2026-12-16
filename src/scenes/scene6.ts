import {ActorBase} from '../lib/anim';
import {FPS, findWordTime, getScene, getSceneConfig} from '../lib/timing';
import {ALI, DEMIR} from './looks';
import {clamp01, easeInOut, easeOut, lerp, SceneSpec} from './types';

export function buildScene6(): SceneSpec {
  const t = getScene(6);
  const cfg = getSceneConfig(6);
  const F = (kw: string, occ = 1) => Math.round(findWordTime(t, kw, occ, 'start') * FPS);

  const glowStart = Math.max(0, F('kuyunun') - 8);
  const rippleStart = F('garip');
  const demirRun = Math.max(0, F('Demir') - 2);
  const aliRun = Math.max(0, F('Ali') - 2);
  const boom = F('BOOM');
  const endTitleStart = boom + 34;

  const runDur = 34;

  const demir: ActorBase = {
    look: DEMIR,
    x: -0.62,
    z: 3.6,
    rotY: Math.PI,
    expr: 'serious',
    actions: [
      {type: 'expr', start: 0, expr: 'serious'},
      {type: 'move', start: demirRun, dur: runDur, to: [-0.6, 0.45], face: Math.PI, ease: 'inOut'},
      {type: 'expr', start: demirRun + runDur - 4, expr: 'shocked'},
      {type: 'head', start: demirRun + runDur, dur: 10, pitch: 0.16, yaw: 0},
      {type: 'expr', start: boom, expr: 'scared'},
      {type: 'jump', start: boom, dur: 12, height: 0.22},
    ],
  };

  const ali: ActorBase = {
    look: ALI,
    x: 0.62,
    z: 3.6,
    rotY: Math.PI,
    expr: 'neutral',
    actions: [
      {type: 'expr', start: 0, expr: 'neutral'},
      {type: 'move', start: aliRun, dur: runDur, to: [0.6, 0.45], face: Math.PI, ease: 'inOut'},
      {type: 'expr', start: aliRun + runDur - 4, expr: 'shocked'},
      {type: 'head', start: aliRun + runDur, dur: 10, pitch: 0.16, yaw: 0},
      {type: 'expr', start: boom, expr: 'scared'},
      {type: 'jump', start: boom + 2, dur: 12, height: 0.2},
    ],
  };

  return {
    id: 6,
    env: cfg.env as 'night',
    actors: [demir, ali],
    foreground: [
      {type: 'bush', pos: [1.0, 7.3], scale: 1.3},
      {type: 'rock', pos: [-0.95, 7.5], scale: 1.2},
    ],
    litLamps: [2, 3],
    wellGlow: (frame) => {
      const rise = easeInOut(clamp01((frame - glowStart) / 70));
      const burst = clamp01((frame - boom) / 26);
      return 0.55 * rise + 0.85 * burst;
    },
    ripple: (frame) => easeOut(clamp01((frame - rippleStart) / 16)),
    flash: (frame) => {
      const f = frame - boom;
      if (f < 0) return 0;
      if (f < 4) return f / 4;
      if (f < 16) return 1;
      if (f < 30) return 1 - (f - 16) / 14;
      return 0;
    },
    blackout: (frame) => clamp01((frame - boom - 16) / 10),
    endTitleText: cfg.endTitle,
    endTitleStart,
    camera: (frame) => {
      const pre = easeInOut(clamp01(frame / Math.max(1, boom)));
      const prePos: [number, number, number] = [lerp(0.5, 0.12, pre), lerp(3.1, 2.45, pre), lerp(9.2, 6.5, pre)];
      const preTarget: [number, number, number] = [0, lerp(1.15, 1.0, pre), -1.8];
      // SADECE burada: BOOM anında ani kamera yaklaşması
      const zoom = easeOut(clamp01((frame - boom) / 7));
      return {
        pos: [lerp(prePos[0], 0, zoom), lerp(prePos[1], 1.95, zoom), lerp(prePos[2], 1.4, zoom)],
        target: [0, lerp(preTarget[1], 0.95, zoom), -1.8],
        fov: lerp(46, 38, zoom),
      };
    },
  };
}
