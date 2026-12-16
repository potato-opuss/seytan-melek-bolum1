import {ActorBase} from '../lib/anim';
import {FPS, findWordTime, getScene, getSceneConfig} from '../lib/timing';
import {ALI, DEMIR, villager} from './looks';
import {clamp01, easeInOut, faceTo, lerp, SceneSpec} from './types';

export function buildScene2(): SceneSpec {
  const t = getScene(2);
  const cfg = getSceneConfig(2);
  const F = (kw: string, occ = 1) => Math.round(findWordTime(t, kw, occ, 'start') * FPS);

  const approachAt = F('herkes');
  const pullAt = F('anneler');
  const demirWord = F('Demir', 2);
  const demirStop = F('suçu');
  const sadAt = F('Hiçbir');

  const ali: ActorBase = {
    look: ALI,
    x: -1.5,
    z: 1.5,
    rotY: 0,
    expr: 'smile',
    actions: [
      {type: 'expr', start: 0, expr: 'smile'},
      {type: 'wave', start: F('selam'), dur: 60},
    ],
  };

  // Köylüler Ali'ye yaklaşır (yumuşak), anneler Demir geçerken çocukları geri çeker
  const movers: ActorBase[] = [
    {
      look: villager('v2-mom1', 0, {female: true}),
      x: -5.0,
      z: -0.6,
      rotY: faceTo([-5.0, -0.6], [-3.0, 0.9]),
      expr: 'neutral',
      actions: [
        {type: 'move', start: approachAt, dur: 64, to: [-3.0, 0.9], face: faceTo([-5.0, -0.6], [-3.0, 0.9])},
        {type: 'turn', start: approachAt + 64, dur: 14, to: faceTo([-3.0, 0.9], [-1.5, 1.5])},
        {type: 'expr', start: F('gülümserdi'), expr: 'smile'},
        // çocuğunu içeri çeker: geri adım + korkmuş yüz
        {type: 'expr', start: pullAt, expr: 'scared'},
        {type: 'arms', start: pullAt, dur: 9999, hold: true},
        {type: 'move', start: pullAt, dur: 28, to: [-4.3, -0.7], face: faceTo([-3.0, 0.9], [-4.3, -0.7]), ease: 'backOut'},
      ],
    },
    {
      look: villager('v2-kid1', 1, {child: true}),
      x: -4.2,
      z: -1.7,
      rotY: faceTo([-4.2, -1.7], [-2.3, 1.6]),
      expr: 'smile',
      actions: [
        {type: 'move', start: approachAt + 4, dur: 60, to: [-2.3, 1.6], face: faceTo([-4.2, -1.7], [-2.3, 1.6])},
        {type: 'turn', start: approachAt + 64, dur: 12, to: faceTo([-2.3, 1.6], [-1.5, 1.5])},
        // Ali'ye çiçek uzatır
        {type: 'arms', start: approachAt + 66, dur: 9999, hold: true},
        {type: 'expr', start: F('gülümserdi'), expr: 'smile'},
        {type: 'expr', start: pullAt, expr: 'scared'},
        {type: 'arms', start: pullAt, dur: 4},
        {type: 'move', start: pullAt + 3, dur: 24, to: [-3.7, 0.3], face: faceTo([-2.3, 1.6], [-3.7, 0.3]), ease: 'backOut'},
      ],
    },
    {
      look: villager('v2-m2', 3),
      x: -1.5,
      z: -3.0,
      rotY: faceTo([-1.5, -3.0], [-0.4, 0.0]),
      expr: 'neutral',
      actions: [
        {type: 'move', start: approachAt + 2, dur: 62, to: [-0.4, 0.0], face: faceTo([-1.5, -3.0], [-0.4, 0.0])},
        {type: 'turn', start: approachAt + 64, dur: 14, to: faceTo([-0.4, 0.0], [-1.5, 1.5])},
        {type: 'expr', start: F('gülümserdi'), expr: 'smile'},
      ],
    },
    {
      look: villager('v2-mom2', 5, {female: true}),
      x: -0.3,
      z: -3.3,
      rotY: faceTo([-0.3, -3.3], [0.3, -0.3]),
      expr: 'neutral',
      actions: [
        {type: 'move', start: approachAt + 3, dur: 62, to: [0.3, -0.3], face: faceTo([-0.3, -3.3], [0.3, -0.3])},
        {type: 'turn', start: approachAt + 65, dur: 14, to: faceTo([0.3, -0.3], [-1.5, 1.5])},
        {type: 'expr', start: F('gülümserdi'), expr: 'smile'},
        {type: 'expr', start: pullAt, expr: 'scared'},
        {type: 'arms', start: pullAt, dur: 9999, hold: true},
        {type: 'move', start: pullAt, dur: 28, to: [0.6, 1.7], face: faceTo([0.3, -0.3], [0.6, 1.7]), ease: 'backOut'},
      ],
    },
    {
      look: villager('v2-kid2', 7, {child: true}),
      x: 0.9,
      z: -3.6,
      rotY: faceTo([0.9, -3.6], [1.1, 0.5]),
      expr: 'smile',
      actions: [
        {type: 'move', start: approachAt + 6, dur: 60, to: [1.1, 0.5], face: faceTo([0.9, -3.6], [1.1, 0.5])},
        {type: 'expr', start: F('gülümserdi'), expr: 'smile'},
        {type: 'expr', start: pullAt, expr: 'scared'},
        {type: 'move', start: pullAt + 2, dur: 24, to: [1.4, 2.1], face: faceTo([1.1, 0.5], [1.4, 2.1]), ease: 'backOut'},
      ],
    },
  ];

  // Demir: sokaktan geçerken önce yürür, sonra durup başını eğer
  const demirWalkDur = Math.max(20, demirStop - demirWord);
  const demir: ActorBase = {
    look: DEMIR,
    x: 5.9,
    z: 0.35,
    rotY: Math.PI / 2,
    expr: 'serious',
    hidden: true,
    actions: [
      {type: 'hide', start: 0, hidden: true},
      {type: 'hide', start: demirWord - 2, hidden: false},
      {type: 'move', start: demirWord, dur: demirWalkDur, to: [0.5, 0.35], face: -Math.PI / 2, ease: 'inOut'},
      {type: 'turn', start: demirWord + demirWalkDur, dur: 22, to: 0},
      {type: 'expr', start: demirWord + demirWalkDur, expr: 'sad'},
      {type: 'head', start: sadAt, dur: 26, pitch: 0.26, yaw: -0.1},
    ],
  };

  return {
    id: 2,
    env: cfg.env as 'day',
    actors: [ali, demir, ...movers],
    foreground: [
      {type: 'tree', pos: [3.3, 6.9], scale: 1.25},
      {type: 'bush', pos: [-3.3, 7.0], scale: 1.4},
    ],
    camera: (frame, dur) => {
      const e = easeInOut(clamp01(frame / dur));
      return {
        pos: [lerp(2.9, -2.9, e), lerp(3.3, 3.0, e), lerp(10.4, 10.1, e)],
        target: [lerp(0.7, -0.7, e), 1.42, lerp(0.6, 0.8, e)],
        fov: 45,
      };
    },
  };
}
