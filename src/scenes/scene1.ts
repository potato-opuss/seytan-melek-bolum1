import {ActorBase} from '../lib/anim';
import {FPS, findWordTime, getScene, getSceneConfig} from '../lib/timing';
import {ALI, DEMIR, villager} from './looks';
import {clamp01, easeInOut, lerp, SceneSpec} from './types';

export function buildScene1(): SceneSpec {
  const t = getScene(1);
  const cfg = getSceneConfig(1);
  const F = (kw: string, occ = 1) => Math.round(findWordTime(t, kw, occ, 'start') * FPS);

  const panStart = F('Şeytan');
  const waveStart = F('Melek');

  const ali: ActorBase = {
    look: ALI,
    x: -0.95,
    z: 1.25,
    rotY: 0,
    expr: 'smile',
    actions: [
      {type: 'expr', start: 0, expr: 'smile'},
      {type: 'wave', start: waveStart, dur: 64},
    ],
  };

  const demir: ActorBase = {
    look: DEMIR,
    x: 0.95,
    z: 1.25,
    rotY: 0,
    expr: 'serious',
    actions: [
      {type: 'expr', start: 0, expr: 'serious'},
      {type: 'head', start: panStart, dur: 22, pitch: 0.14, yaw: -0.08},
      {type: 'expr', start: panStart + 8, expr: 'serious'},
    ],
  };

  const spots: {pos: [number, number]; i: number; female?: boolean; child?: boolean}[] = [
    {pos: [-3.3, -1.4], i: 0, female: true},
    {pos: [-2.0, -2.3], i: 1},
    {pos: [-0.7, -3.0], i: 2, female: true},
    {pos: [0.7, -2.9], i: 3},
    {pos: [2.1, -2.3], i: 4},
    {pos: [3.4, -1.5], i: 5, female: true},
    {pos: [-2.9, -0.2], i: 6, child: true},
    {pos: [2.9, -0.1], i: 7, child: true},
  ];

  const villagers: ActorBase[] = spots.map((s, idx) => ({
    look: villager(`v1-${s.i}`, s.i, {female: s.female, child: s.child}),
    x: s.pos[0],
    z: s.pos[1],
    rotY: s.pos[0] * -0.07,
    expr: idx % 3 === 0 ? 'smile' : 'neutral',
    actions: [{type: 'expr', start: 0, expr: idx % 3 === 0 ? 'smile' : 'neutral'}],
  }));

  const actors: ActorBase[] = [ali, demir, ...villagers];

  return {
    id: 1,
    env: cfg.env as 'sunset',
    actors,
    topTitle: cfg.title,
    foreground: [
      {type: 'tree', pos: [-4.4, 11.2], scale: 1.15},
      {type: 'bush', pos: [4.2, 10.8], scale: 1.5},
      {type: 'fence', pos: [4.6, 12.4], scale: 1.2},
    ],
    camera: (frame, dur) => {
      const k = clamp01(frame / dur);
      const e = easeInOut(k);
      const z = lerp(14.6, 9.2, e);
      const y = lerp(4.7, 3.05, e);
      // "Şeytan" kelimesinde kamera hafifçe Demir'e kayar
      const pan = easeInOut(clamp01((frame - panStart) / 40));
      return {
        pos: [pan * 0.95, y, z],
        target: [pan * 0.7, lerp(1.5, 1.35, e), 0.55],
        fov: 45,
      };
    },
  };
}
