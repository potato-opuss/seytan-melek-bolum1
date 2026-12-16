import {ActorBase, evaluateActor} from '../lib/anim';
import {FPS, findWordTime, getScene, getSceneConfig} from '../lib/timing';
import {DEMIR} from './looks';
import {clamp01, easeInOut, lerp, SceneSpec} from './types';

export function buildScene3(): SceneSpec {
  const t = getScene(3);
  const cfg = getSceneConfig(3);
  const F = (kw: string, occ = 1) => Math.round(findWordTime(t, kw, occ, 'start') * FPS);

  const showAt = F('sessizce') - 4;
  const walkStart = F('sessizce');
  const pauseAt = F('Sırtında');
  const walk2Start = F('Peki');
  const walk1Dur = Math.max(16, pauseAt - walkStart);
  const walk2Dur = Math.max(30, t.frames - 8 - walk2Start);

  const demir: ActorBase = {
    look: DEMIR,
    x: 4.7,
    z: -2.8,
    rotY: -Math.PI / 2,
    expr: 'serious',
    sack: true,
    hidden: true,
    actions: [
      {type: 'hide', start: 0, hidden: true},
      {type: 'hide', start: showAt, hidden: false},
      {type: 'move', start: walkStart, dur: walk1Dur, to: [1.1, -0.1], face: Math.atan2(-3.6, 2.7), ease: 'inOut'},
      // çuval anlatılırken durup etrafı kontrol eder (sinsi)
      {type: 'expr', start: pauseAt, expr: 'sly'},
      {type: 'head', start: pauseAt, dur: 12, yaw: 0.55, pitch: 0},
      {type: 'head', start: F('kocaman'), dur: 12, yaw: -0.55, pitch: 0},
      {type: 'head', start: F('vardı'), dur: 9, yaw: 0, pitch: 0},
      // "Peki nereye gidiyordu?" → köyün dışına doğru yürümeye başlar
      {type: 'expr', start: walk2Start, expr: 'serious'},
      {
        type: 'move',
        start: walk2Start,
        dur: walk2Dur,
        to: [1.6, -8.8],
        face: Math.atan2(0.5, -8.7),
        ease: 'inOut',
      },
    ],
  };

  return {
    id: 3,
    env: cfg.env as 'night',
    actors: [demir],
    foreground: [
      {type: 'bush', pos: [-1.7, 2.7], scale: 1.3},
      {type: 'lamp', pos: [2.9, 2.9]},
      {type: 'rock', pos: [-2.4, 3.6], scale: 1.1},
    ],
    litLamps: [2, 3],
    camera: (frame, dur) => {
      const e = easeInOut(clamp01(frame / dur));
      const d = evaluateActor(demir, frame);
      return {
        pos: [lerp(2.5, 1.65, e), lerp(3.1, 2.55, e), lerp(4.7, 1.5, e)],
        target: [d.x * 0.8, 1.35, d.z],
        fov: 46,
      };
    },
  };
}
