import {ActorBase} from '../lib/anim';
import {FPS, findWordTime, getScene, getSceneConfig} from '../lib/timing';
import {ALI, villager} from './looks';
import {clamp01, easeInOut, easeOut, faceTo, lerp, SceneSpec} from './types';

export function buildScene4(): SceneSpec {
  const t = getScene(4);
  const cfg = getSceneConfig(4);
  const F = (kw: string, occ = 1) => Math.round(findWordTime(t, kw, occ, 'start') * FPS);

  const runStart = Math.max(0, F('köylüler') - 6);
  const arrive = F('koştu');
  const fillStart = F('dolmuştu') - 20;
  const shockAt = F('dolmuştu') - 2;
  const shoutAt = F('bağırdı');
  const gatherAt = F('Ali', 1);
  const joyAt = F('mucize');
  const aliSmileAt = F('gülümsedi');

  const ali: ActorBase = {
    look: ALI,
    x: 0.4,
    z: 1.1,
    rotY: 0,
    expr: 'neutral',
    actions: [
      {type: 'expr', start: 0, expr: 'neutral'},
      {type: 'expr', start: aliSmileAt, expr: 'smile'},
    ],
  };

  /** koşma → varış → şaşkın → sevinç → Ali'nin etrafında toplanma */
  const mk = (
    key: string,
    i: number,
    start: [number, number],
    atFountain: [number, number],
    aroundAli: [number, number],
    opts: {female?: boolean; child?: boolean} = {},
  ): ActorBase => {
    const runDur = Math.max(20, arrive - runStart);
    const arriveAt = runStart + runDur;
    return {
      look: villager(key, i, opts),
      x: start[0],
      z: start[1],
      rotY: faceTo(start, atFountain),
      expr: 'neutral',
      actions: [
        {type: 'move', start: runStart, dur: runDur, to: atFountain, face: faceTo(start, atFountain), ease: 'inOut'},
        {type: 'turn', start: arriveAt, dur: 14, to: faceTo(atFountain, [-2.6, -0.4])},
        {type: 'expr', start: shockAt, expr: 'shocked'},
        {type: 'expr', start: shoutAt, expr: 'shocked'},
        {type: 'talk', start: shoutAt, dur: 40},
        {type: 'arms', start: shoutAt, dur: 46},
        {type: 'expr', start: joyAt, expr: 'smile'},
        {type: 'arms', start: joyAt, dur: 9999, hold: true},
        {
          type: 'move',
          start: gatherAt,
          dur: 46,
          to: aroundAli,
          face: faceTo(aroundAli, [0.4, 1.1]),
          ease: 'inOut',
        },
      ],
    };
  };

  const villagers: ActorBase[] = [
    mk('v4-a', 0, [-0.3, -0.9], [-1.1, 0.8], [-0.9, 1.8], {female: true}),
    mk('v4-b', 2, [1.5, 0.1], [-1.6, -1.6], [0.0, 2.4]),
    mk('v4-c', 4, [2.6, 1.2], [-3.6, 1.3], [1.6, 1.9]),
    mk('v4-k1', 1, [1.9, -1.2], [-1.4, 1.6], [-0.4, 0.5], {child: true}),
    mk('v4-k2', 6, [1.4, 2.3], [-0.8, 0.9], [1.4, 0.4], {child: true}),
  ];

  return {
    id: 4,
    env: cfg.env as 'day',
    actors: [ali, ...villagers],
    foreground: [
      {type: 'tree', pos: [1.3, 5.7], scale: 1.3},
      {type: 'rock', pos: [-0.7, 6.3], scale: 1.2},
    ],
    water: (frame) => {
      const f = frame - fillStart;
      if (f <= 0) return 0;
      return easeOut(clamp01(f / 18));
    },
    camera: (frame, dur) => {
      const e = easeInOut(clamp01(frame / dur));
      return {
        pos: [lerp(0.6, -1.5, e), lerp(2.9, 2.15, e), lerp(8.2, 3.6, e)],
        target: [lerp(-1.0, -2.2, e), lerp(1.15, 1.05, e), lerp(0.2, -0.4, e)],
        fov: 46,
      };
    },
  };
}
