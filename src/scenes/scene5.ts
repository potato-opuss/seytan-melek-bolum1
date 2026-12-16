import {ActorBase} from '../lib/anim';
import {FPS, findWordTime, getScene, getSceneConfig} from '../lib/timing';
import {ALI, DEMIR, villager} from './looks';
import {clamp01, easeInOut, faceTo, lerp, SceneSpec} from './types';

export function buildScene5(): SceneSpec {
  const t = getScene(5);
  const cfg = getSceneConfig(5);
  const F = (kw: string, occ = 1) => Math.round(findWordTime(t, kw, occ, 'start') * FPS);

  const lookAtDemir = F('gerçeği');
  const seriousAt = F('biliyordu', 1);
  const sadAt = F('susuyordu');
  const demirHeadAt = F('anlayacaksın');

  const ali: ActorBase = {
    look: ALI,
    x: -0.5,
    z: 2.0,
    rotY: 0,
    expr: 'smile',
    actions: [
      {type: 'expr', start: 0, expr: 'smile'},
      // kalabalığın arasından uzakta gölgedeki Demir'e bakar
      {type: 'head', start: lookAtDemir, dur: 22, yaw: 0.5, pitch: 0.04},
      // gülümseme → ciddi → üzgün (7 karelik yumuşak geçişler)
      {type: 'expr', start: seriousAt, expr: 'serious'},
      {type: 'expr', start: sadAt, expr: 'sad'},
    ],
  };

  const demir: ActorBase = {
    look: DEMIR,
    x: 2.4,
    z: -5.2,
    rotY: faceTo([2.4, -5.2], [-0.5, 2.0]),
    expr: 'sad',
    headPitch: 0.16,
    actions: [
      {type: 'expr', start: 0, expr: 'sad'},
      {type: 'head', start: demirHeadAt, dur: 26, pitch: 0.34, yaw: 0},
    ],
  };

  const crowdSpec: {pos: [number, number]; i: number; female?: boolean; child?: boolean}[] = [
    {pos: [-2.6, -1.0], i: 0, female: true},
    {pos: [-1.2, -1.9], i: 2},
    {pos: [0.3, -1.2], i: 4, female: true},
    {pos: [0.6, -2.9], i: 6, child: true},
  ];
  const crowd: ActorBase[] = crowdSpec.map((c, idx) => ({
    look: villager(`v5-${c.i}`, c.i, {female: c.female, child: c.child}),
    x: c.pos[0],
    z: c.pos[1],
    rotY: 0,
    expr: idx % 2 === 0 ? 'smile' : 'neutral',
    actions: [{type: 'expr', start: 0, expr: idx % 2 === 0 ? 'smile' : 'neutral'}],
  }));

  return {
    id: 5,
    env: cfg.env as 'day',
    actors: [ali, demir, ...crowd],
    foreground: [
      {type: 'bush', pos: [-2.0, 4.2], scale: 1.3},
      {type: 'rock', pos: [1.8, 4.5], scale: 1.1},
    ],
    camera: (frame, dur) => {
      const e = easeInOut(clamp01(frame / dur));
      return {
        pos: [lerp(-0.1, -0.48, e), lerp(1.82, 1.64, e), lerp(5.7, 3.05, e)],
        target: [-0.5, lerp(1.58, 1.62, e), 2.0],
        fov: 42,
      };
    },
  };
}
