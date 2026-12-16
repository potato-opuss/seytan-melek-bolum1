import {
  actorPos,
  clamp,
  computeActor,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  smoothstep,
  type FaceDir,
  type RimSpec,
  type Track,
} from './anim.ts';
import {segAABB, type V3} from './geom.ts';
import {ALI, DEMIR, villager} from '../scenes/looks.ts';
import type {EnvName} from '../world/env.ts';
import {propAABBs, type DioramaName} from '../world/dioramas.ts';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL_FRAMES = 1290;
export const PREVIEW_FRAMES = 90;

export const RIM_DAY: RimSpec = {color: '#ffffff', intensity: 2.4};
export const RIM_SUNSET: RimSpec = {color: '#ffb27a', intensity: 3.4};
export const RIM_NIGHT: RimSpec = {color: '#9bbcff', intensity: 5.5};

export type LookSpec =
  | {actor: string; dx?: number; dy?: number; dz?: number}
  | {point: [number, number, number]};

export type CameraSpec = {
  from: V3;
  to: V3;
  lookAt: LookSpec;
  fov: number;
  fovTo?: number;
  shake?: number;
  zoomFrames?: number;
};

export type ShotFx = {
  beam?: number;
  cubes?: number;
  tremor?: number;
  rise?: number;
  explosionAt?: number;
  smoke?: number;
  shadowGrow?: boolean;
  shadowPatch?: [number, number];
  fountain?: 'dry' | 'burst';
  burstAt?: number;
  sackGlow?: boolean;
  pale?: number;
  haloDim?: number;
};

export type SubSpec = {
  text: string;
  afterActor: string;
  dur?: number;
  gap?: number;
};

export type ShotSize = 'wide' | 'medium' | 'close' | 'fx';

export type ShotDef = {
  id: string;
  dur: number;
  diorama: DioramaName;
  env: EnvName;
  size: ShotSize;
  camera: CameraSpec;
  tracks: Track[];
  sub?: SubSpec;
  fx?: ShotFx;
};

export type Shot = ShotDef & {scene: number; start: number; absStart: number};

export type Scene = {id: number; start: number; dur: number; shots: Shot[]};

const shot = (def: ShotDef): ShotDef => def;

// ---------------------------------------------------------------------------
// SAHNE 1 — gün batımı, köy meydanı (120 kare)
// ---------------------------------------------------------------------------
const scene1: ShotDef[] = [
  shot({
    id: '1A',
    dur: 45,
    diorama: 'square',
    env: 'sunset',
    size: 'close',
    camera: {
      from: [0.55, 1.6, 4.05],
      to: [0.3, 1.56, 3.45],
      lookAt: {actor: 'ali', dy: 1.47},
      fov: 35,
    },
    tracks: [{id: 'ali', look: ALI, from: [0, 0.6], face: 'camera', expr: 'smile', rim: RIM_SUNSET}],
    sub: {text: 'Köyde iki kardeş vardı.', afterActor: 'ali', dur: 37},
  }),
  shot({
    id: '1B',
    dur: 35,
    diorama: 'square',
    env: 'sunset',
    size: 'medium',
    camera: {
      from: [0, 1.42, 6.6],
      to: [0, 1.32, 5.2],
      lookAt: {actor: 'ali', dy: 1.12},
      fov: 35,
    },
    tracks: [
      {
        id: 'ali',
        look: ALI,
        from: [0, 0.6],
        face: 'camera',
        expr: 'smile',
        icon: 'spark',
        iconAt: 8,
        rim: RIM_SUNSET,
      },
    ],
    sub: {text: 'Biri *MELEK*.', afterActor: 'ali', dur: 27},
  }),
  shot({
    id: '1C',
    dur: 40,
    diorama: 'square',
    env: 'sunset',
    size: 'close',
    camera: {
      from: [-0.55, 1.6, 4.1],
      to: [-0.2, 1.56, 3.5],
      lookAt: {actor: 'demir', dy: 1.47},
      fov: 35,
    },
    tracks: [{id: 'demir', look: DEMIR, from: [0, 0.6], face: 'camera', expr: 'serious', rim: RIM_SUNSET}],
    fx: {shadowGrow: true},
    sub: {text: 'Biri *ŞEYTAN*.', afterActor: 'demir', dur: 32},
  }),
];

// ---------------------------------------------------------------------------
// SAHNE 2 — gündüz, köy meydanı (150 kare)
// ---------------------------------------------------------------------------
const scene2: ShotDef[] = [
  shot({
    id: '2A',
    dur: 55,
    diorama: 'square',
    env: 'day',
    size: 'wide',
    camera: {
      from: [1.2, 3.5, 12.6],
      to: [1.8, 3.3, 11.8],
      lookAt: {actor: 'ali', dy: 1.2},
      fov: 42,
    },
    tracks: [
      {id: 'ali', look: ALI, from: [-2.4, 0.6], to: [-0.2, 0.6], face: 'right', walk: [6, 48], expr: 'smile', rim: RIM_DAY},
      {id: 'kid1', look: villager('kid1', 2, {child: true}), from: [-1.0, 1.5], to: [0.8, 1.5], face: 'left', walk: [10, 50], expr: 'smile'},
      {id: 'kid2', look: villager('kid2', 3, {child: true}), from: [1.3, 0.2], face: 'camera', expr: 'smile', wave: true},
      {id: 'kid3', look: villager('kid3', 5, {child: true}), from: [-3.6, -0.2], face: 'camera', expr: 'smile', jumpAt: 18},
      {id: 'mum1', look: villager('mum1', 0, {female: true}), from: [2.9, -0.6], face: 'camera', expr: 'smile'},
    ],
    sub: {text: "Herkes Ali'yi severdi.", afterActor: 'ali', dur: 43},
  }),
  shot({
    id: '2B',
    dur: 50,
    diorama: 'square',
    env: 'day',
    size: 'medium',
    camera: {
      from: [4.4, 1.72, 5.4],
      to: [3.9, 1.68, 4.9],
      lookAt: {actor: 'demir', dy: 1.02},
      fov: 38,
    },
    tracks: [
      {
        id: 'demir',
        look: DEMIR,
        from: [1.5, 0.5],
        to: [0.8, 0.5],
        face: 'camera',
        walk: [2, 46],
        expr: 'sad',
        headPitch: 0.1,
        rim: RIM_DAY,
      },
      {id: 'mum2', look: villager('mum2', 4, {female: true}), from: [0.4, -1.0], to: [-2.2, -1.0], face: 'left', walk: [8, 42], expr: 'scared'},
      {id: 'kid4', look: villager('kid4', 6, {child: true}), from: [-0.2, -0.4], to: [-2.6, -0.4], face: 'left', walk: [8, 42], expr: 'scared'},
      {id: 'mum3', look: villager('mum3', 7, {female: true}), from: [-1.6, 1.1], to: [-3.4, 1.1], face: 'left', walk: [4, 38], expr: 'scared'},
    ],
    sub: {text: "Demir'den ise korkarlardı.", afterActor: 'demir', dur: 41},
  }),
  shot({
    id: '2C',
    dur: 45,
    diorama: 'square',
    env: 'day',
    size: 'close',
    camera: {
      from: [0.15, 1.6, 4.0],
      to: [-0.15, 1.56, 3.5],
      lookAt: {actor: 'demir', dy: 1.47},
      fov: 35,
    },
    tracks: [
      {
        id: 'demir',
        look: DEMIR,
        from: [-0.4, 0.5],
        face: 'camera',
        expr: 'sad',
        headPitch: 0.14,
        icon: 'cloud',
        iconAt: 10,
        iconX: 0.62,
        iconY: 1.92,
        rim: RIM_DAY,
      },
    ],
  }),
];

// ---------------------------------------------------------------------------
// SAHNE 3 — gece, yol + Demir'in evi (180 kare)
// ---------------------------------------------------------------------------
const scene3: ShotDef[] = [
  shot({
    id: '3A',
    dur: 60,
    diorama: 'road',
    env: 'night',
    size: 'wide',
    camera: {
      from: [1.8, 2.5, 8.6],
      to: [2.4, 2.35, 7.7],
      lookAt: {actor: 'demir', dy: 1.25},
      fov: 40,
    },
    tracks: [
      {
        id: 'demir',
        look: DEMIR,
        from: [4, -2.9],
        to: [4, -1.5],
        face: 'front',
        walk: [12, 50],
        enterAt: 4,
        expr: 'serious',
        rim: RIM_NIGHT,
      },
    ],
    sub: {text: 'Ama her gece...', afterActor: 'demir', dur: 48},
  }),
  shot({
    id: '3B',
    dur: 60,
    diorama: 'road',
    env: 'night',
    size: 'medium',
    camera: {
      from: [-2.6, 1.6, 4.7],
      to: [-3.4, 1.55, 4.3],
      lookAt: {actor: 'demir', dy: 1.05},
      fov: 38,
    },
    tracks: [
      {
        id: 'demir',
        look: DEMIR,
        from: [1.6, 0.4],
        to: [-1.1, 0.4],
        face: 'left',
        walk: [2, 58],
        sack: true,
        expr: 'serious',
        rim: RIM_NIGHT,
      },
    ],
    sub: {text: 'Demir gizlice çıkıyordu.', afterActor: 'demir', dur: 51},
  }),
  shot({
    id: '3C',
    dur: 60,
    diorama: 'road',
    env: 'night',
    size: 'close',
    camera: {
      from: [-6.4, 1.62, 3.6],
      to: [-5.8, 1.58, 3.2],
      lookAt: {actor: 'demir', dx: 0.02, dy: 1.35, dz: 0},
      fov: 35,
    },
    tracks: [
      {
        id: 'demir',
        look: DEMIR,
        from: [-4.3, 0.3],
        face: 'camera',
        sack: true,
        expr: 'serious',
        rim: RIM_NIGHT,
      },
    ],
    fx: {sackGlow: true},
    sub: {text: 'Çuvalda ne vardı?', afterActor: 'demir', dur: 51},
  }),
];

// ---------------------------------------------------------------------------
// SAHNE 4 — gündüz, meydan (180 kare)
// ---------------------------------------------------------------------------
const scene4: ShotDef[] = [
  shot({
    id: '4A',
    dur: 55,
    diorama: 'square',
    env: 'day',
    size: 'wide',
    camera: {
      from: [0.8, 3.2, 8.8],
      to: [0.5, 3.0, 8.2],
      lookAt: {actor: 'ali', dy: 1.2},
      fov: 42,
    },
    tracks: [
      {id: 'v1', look: villager('v1', 0, {female: true}), from: [-1.6, -2.5], face: 'back', expr: 'sad'},
      {id: 'v2', look: villager('v2', 1), from: [1.0, -2.7], face: 'back', expr: 'sad'},
      {id: 'kid5', look: villager('kid5', 2, {child: true}), from: [-0.2, -2.9], face: 'back', expr: 'sad'},
      {id: 'ali', look: ALI, from: [2.4, -1.4], face: 'camera', expr: 'sad', rim: RIM_DAY},
    ],
    fx: {fountain: 'dry'},
    sub: {text: 'O sabah çeşme kurumuştu.', afterActor: 'ali', dur: 47},
  }),
  shot({
    id: '4B',
    dur: 65,
    diorama: 'square',
    env: 'day',
    size: 'medium',
    camera: {
      from: [0.2, 1.75, 4.4],
      to: [0.2, 1.65, 3.8],
      lookAt: {actor: 'ali', dy: 1.2},
      fov: 40,
    },
    tracks: [
      {
        id: 'v1',
        look: villager('v1', 0, {female: true}),
        from: [-1.1, -2.4],
        face: 'camera',
        expr: 'shocked',
        exprEnd: 'smile',
        exprAt: 18,
        jumpAt: 14,
        icon: '!',
        iconAt: 6,
        iconX: 0.35,
        iconY: 2.35,
      },
      {
        id: 'ali',
        look: ALI,
        from: [0.3, -2.2],
        face: 'camera',
        expr: 'shocked',
        exprEnd: 'smile',
        exprAt: 20,
        jumpAt: 24,
        rim: RIM_DAY,
      },
      {
        id: 'v2',
        look: villager('v2', 1),
        from: [1.5, -2.5],
        face: 'camera',
        expr: 'shocked',
        exprEnd: 'smile',
        exprAt: 22,
        jumpAt: 30,
        icon: '!',
        iconAt: 8,
        iconX: -0.45,
        iconY: 2.3,
      },
      {
        id: 'kid5',
        look: villager('kid5', 2, {child: true}),
        from: [-0.3, -2.7],
        face: 'camera',
        expr: 'shocked',
        exprEnd: 'smile',
        exprAt: 28,
        jumpAt: 36,
      },
    ],
    fx: {fountain: 'burst', burstAt: 6},
    sub: {text: 'Ama su birden fışkırdı!', afterActor: 'ali', dur: 57},
  }),
  shot({
    id: '4C',
    dur: 60,
    diorama: 'square',
    env: 'day',
    size: 'medium',
    camera: {
      from: [0.25, 2.4, 6.4],
      to: [0.05, 2.3, 5.8],
      lookAt: {actor: 'ali', dy: 1.35},
      fov: 36,
    },
    tracks: [
      {id: 'carrier', look: villager('carrier', 1), from: [0, -0.5], face: 'camera', expr: 'smile', armsUp: true},
      {
        id: 'ali',
        look: ALI,
        from: [0, 0.45],
        baseY: 1.72,
        face: 'camera',
        expr: 'smile',
        headYaw: -0.42,
        headYawAt: 26,
        rim: RIM_DAY,
      },
      {id: 'v2', look: villager('v2', 1), from: [1.9, 0.9], face: 'camera', expr: 'smile', wave: true},
      {id: 'kid5', look: villager('kid5', 2, {child: true}), from: [-1.7, 0.6], face: 'camera', expr: 'smile', armsUp: true, jumpAt: 30},
    ],
    sub: {text: "Köy hepsini Ali'ye yordu.", afterActor: 'ali', dur: 52},
  }),
];

// ---------------------------------------------------------------------------
// SAHNE 5 — gündüz, meydan (180 kare)
// ---------------------------------------------------------------------------
const scene5: ShotDef[] = [
  shot({
    id: '5A',
    dur: 60,
    diorama: 'square',
    env: 'day',
    size: 'medium',
    camera: {
      from: [0.3, 1.34, 5.9],
      to: [0.55, 1.32, 5.5],
      lookAt: {actor: 'ali', dy: 1.15},
      fov: 35,
    },
    tracks: [
      {
        id: 'ali',
        look: ALI,
        from: [0.6, 0.8],
        face: 'camera',
        expr: 'neutral',
        exprEnd: 'serious',
        exprAt: 18,
        headYaw: 0.42,
        headYawAt: 22,
        rim: RIM_DAY,
      },
      {id: 'demir', look: DEMIR, from: [3.3, -2.3], face: 'camera', expr: 'sly'},
      {id: 'v1', look: villager('v1', 0, {female: true}), from: [-1.3, 1.0], face: 'camera', expr: 'smile'},
      {id: 'v2', look: villager('v2', 1), from: [-2.3, 0.2], face: 'camera', expr: 'smile'},
      {id: 'kid5', look: villager('kid5', 2, {child: true}), from: [-0.4, 1.7], face: 'camera', expr: 'smile', wave: true},
    ],
    sub: {text: 'Ali gerçeği biliyordu.', afterActor: 'ali', dur: 51},
  }),
  shot({
    id: '5B',
    dur: 60,
    diorama: 'square',
    env: 'day',
    size: 'close',
    camera: {
      from: [2.8, 1.6, 1.0],
      to: [2.95, 1.56, 0.65],
      lookAt: {actor: 'demir', dy: 1.47},
      fov: 35,
    },
    tracks: [
      {
        id: 'demir',
        look: DEMIR,
        from: [3.2, -2.2],
        face: 'camera',
        expr: 'sly',
        icon: 'shh',
        iconAt: 10,
        iconX: 0.8,
        iconY: 1.92,
        rim: RIM_DAY,
      },
    ],
    fx: {shadowPatch: [3.2, -2.2]},
  }),
  shot({
    id: '5C',
    dur: 60,
    diorama: 'square',
    env: 'day',
    size: 'close',
    camera: {
      from: [0.62, 1.6, 3.95],
      to: [0.35, 1.56, 3.45],
      lookAt: {actor: 'ali', dy: 1.47},
      fov: 35,
    },
    tracks: [
      {
        id: 'ali',
        look: ALI,
        from: [0.4, 0.8],
        face: 'camera',
        expr: 'sad',
        exprEnd: 'serious',
        exprAt: 24,
        rim: RIM_DAY,
      },
    ],
    sub: {text: 'Ama susuyordu.', afterActor: 'ali', dur: 51},
  }),
];

// ---------------------------------------------------------------------------
// SAHNE 6 — gece, kuyu başı (210 kare)
// ---------------------------------------------------------------------------
const scene6: ShotDef[] = [
  shot({
    id: '6A',
    dur: 80,
    diorama: 'well',
    env: 'night',
    size: 'wide',
    camera: {
      from: [1.7, 3.2, 13.0],
      to: [1.5, 3.0, 12.0],
      lookAt: {actor: 'ali', dy: 1.25},
      fov: 42,
    },
    tracks: [
      {id: 'ali', look: ALI, from: [1.25, 5.2], face: 'back', enterAt: 4, expr: 'serious', rim: RIM_NIGHT},
      {id: 'demir', look: DEMIR, from: [2.0, 5.4], face: 'back', enterAt: 6, sack: true, expr: 'serious', rim: RIM_NIGHT},
    ],
    fx: {beam: 0.75, cubes: 0.7, tremor: 0.5},
    sub: {text: 'O gece kuyudan ses geldi.', afterActor: 'ali', dur: 68},
  }),
  shot({
    id: '6B',
    dur: 65,
    diorama: 'well',
    env: 'night',
    size: 'medium',
    camera: {
      from: [7.8, 1.55, 3.4],
      to: [7.0, 1.5, 2.9],
      lookAt: {actor: 'ali', dy: 1.15},
      fov: 35,
    },
    tracks: [
      {
        id: 'ali',
        look: ALI,
        from: [3.2, 4.6],
        to: [1.6, 2.2],
        face: 'back',
        walk: [2, 60],
        expr: 'scared',
        rim: RIM_NIGHT,
      },
      {
        id: 'demir',
        look: DEMIR,
        from: [2.3, 5.0],
        to: [0.8, 2.7],
        face: 'back',
        walk: [4, 62],
        expr: 'scared',
        sack: true,
        rim: RIM_NIGHT,
      },
    ],
    fx: {beam: 0.85, cubes: 0.8, tremor: 0.6},
    sub: {text: 'İkisi de koştu.', afterActor: 'ali', dur: 55},
  }),
  shot({
    id: '6C',
    dur: 65,
    diorama: 'well',
    env: 'night',
    size: 'medium',
    camera: {
      from: [4.6, 2.0, 6.4],
      to: [3.8, 2.1, 5.4],
      lookAt: {actor: 'ali', dy: 1.15},
      fov: 35,
    },
    tracks: [
      {
        id: 'ali',
        look: ALI,
        from: [1.5, 1.7],
        to: [1.0, 1.35],
        face: 'back',
        walk: [2, 50],
        expr: 'shocked',
        rim: RIM_NIGHT,
      },
      {
        id: 'demir',
        look: DEMIR,
        from: [0.2, 1.8],
        to: [-0.35, 1.5],
        face: 'back',
        walk: [4, 52],
        expr: 'shocked',
        sack: true,
        rim: RIM_NIGHT,
      },
    ],
    fx: {beam: 1.0, cubes: 0.9, tremor: 0.8, rise: 0.7},
    sub: {text: 'Kuyu bir ışıkla parlıyordu.', afterActor: 'ali', dur: 56},
  }),
];

// ---------------------------------------------------------------------------
// SAHNE 7 — gece, kuyu patlaması (180 kare)
// ---------------------------------------------------------------------------
const scene7: ShotDef[] = [
  shot({
    id: '7A',
    dur: 30,
    diorama: 'well',
    env: 'night',
    size: 'fx',
    camera: {
      from: [0.5, 1.68, 2.95],
      to: [0.35, 1.64, 2.5],
      lookAt: {point: [0, 1.0, 0]},
      fov: 35,
    },
    tracks: [],
    fx: {beam: 1.0, cubes: 0.9, tremor: 0.9},
  }),
  shot({
    id: '7B',
    dur: 70,
    diorama: 'well',
    env: 'night',
    size: 'medium',
    camera: {
      from: [4.0, 2.8, 10.0],
      to: [3.0, 2.4, 8.4],
      lookAt: {actor: 'ali', dy: 1.2},
      fov: 42,
      shake: 1,
      zoomFrames: 14,
    },
    tracks: [
      {
        id: 'ali',
        look: ALI,
        from: [2.6, 3.4],
        to: [3.0, 3.8],
        face: 'camera',
        expr: 'scared',
        jumpAt: 2,
        jumpHeight: 0.75,
        rim: RIM_NIGHT,
      },
      {
        id: 'demir',
        look: DEMIR,
        from: [1.8, 3.7],
        to: [1.4, 4.4],
        face: 'camera',
        expr: 'scared',
        jumpAt: 3,
        jumpHeight: 0.7,
        sack: true,
        rim: RIM_NIGHT,
      },
    ],
    fx: {explosionAt: 0, cubes: 0.3},
    sub: {text: '*BOOM*!', afterActor: 'ali', dur: 62},
  }),
  shot({
    id: '7C',
    dur: 80,
    diorama: 'well',
    env: 'night',
    size: 'medium',
    camera: {
      from: [3.5, 2.0, 8.6],
      to: [3.05, 1.78, 7.6],
      lookAt: {actor: 'ali', dy: 1.06},
      fov: 35,
    },
    tracks: [
      {id: 'ali', look: ALI, from: [2.2, 3.2], face: 'camera', expr: 'scared', rim: RIM_NIGHT},
      {id: 'demir', look: DEMIR, from: [1.3, 3.5], face: 'camera', expr: 'shocked', sack: true, rim: RIM_NIGHT},
    ],
    fx: {smoke: 36},
    sub: {text: 'Kuyunun içindekini görünce...', afterActor: 'ali', dur: 72},
  }),
];

// ---------------------------------------------------------------------------
// SAHNE 8 — gece, kuyu + kapanış kartı (90 kare)
// ---------------------------------------------------------------------------
const scene8: ShotDef[] = [
  shot({
    id: '8A',
    dur: 60,
    diorama: 'well',
    env: 'night',
    size: 'close',
    camera: {
      from: [2.35, 1.6, 6.25],
      to: [2.08, 1.56, 5.7],
      lookAt: {actor: 'ali', dy: 1.47},
      fov: 35,
    },
    tracks: [{id: 'ali', look: ALI, from: [2.0, 3.0], face: 'camera', expr: 'scared', rim: RIM_NIGHT}],
    fx: {pale: 0.7, haloDim: 0.85},
    sub: {text: "Ali'nin rengi attı.", afterActor: 'ali', dur: 52},
  }),
  shot({
    id: '8B',
    dur: 30,
    diorama: 'well',
    env: 'night',
    size: 'fx',
    camera: {
      from: [2.3, 1.54, 5.6],
      to: [2.3, 1.54, 5.6],
      lookAt: {point: [2.0, 1.4, 3.0]},
      fov: 35,
    },
    tracks: [],
  }),
];

// ---------------------------------------------------------------------------
// Zaman çizelgesi
// ---------------------------------------------------------------------------
const RAW: {id: number; defs: ShotDef[]}[] = [
  {id: 1, defs: scene1},
  {id: 2, defs: scene2},
  {id: 3, defs: scene3},
  {id: 4, defs: scene4},
  {id: 5, defs: scene5},
  {id: 6, defs: scene6},
  {id: 7, defs: scene7},
  {id: 8, defs: scene8},
];

export const SCENES: Scene[] = (() => {
  const out: Scene[] = [];
  let abs = 0;
  for (const {id, defs} of RAW) {
    let local = 0;
    const shots: Shot[] = [];
    for (const d of defs) {
      shots.push({...d, scene: id, start: local, absStart: abs + local});
      local += d.dur;
    }
    out.push({id, start: abs, dur: local, shots});
    abs += local;
  }
  return out;
})();

export const SHOTS: Shot[] = SCENES.flatMap((s) => s.shots);

export function getScene(id: number): Scene {
  const s = SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`Sahne yok: ${id}`);
  return s;
}

export function shotAt(absFrame: number) {
  const frame = clamp(absFrame, 0, TOTAL_FRAMES - 1);
  const scene = SCENES.find((s) => frame < s.start + s.dur) ?? SCENES[SCENES.length - 1];
  const sf = frame - scene.start;
  const sh = scene.shots.find((x) => sf < x.start + x.dur) ?? scene.shots[scene.shots.length - 1];
  return {scene, shot: sh, f: sf - sh.start, sf};
}

export function trackOf(sh: Shot, id: string): Track | undefined {
  return sh.tracks.find((t) => t.id === id);
}

/** Kamera konumu + bakış noktası + fov (saf matematik; render ve check aynı şeyi kullanır). */
export function camAt(sh: Shot, f: number): {pos: V3; lookAt: V3; fov: number} {
  const cam = sh.camera;
  let e: number;
  if (cam.zoomFrames) {
    e = easeOutCubic(clamp(f / cam.zoomFrames, 0, 1));
  } else {
    e = easeInOutCubic(clamp(f / Math.max(1, sh.dur - 1), 0, 1));
  }
  let pos: V3 = [
    lerp(cam.from[0], cam.to[0], e),
    lerp(cam.from[1], cam.to[1], e),
    lerp(cam.from[2], cam.to[2], e),
  ];
  let look: V3;
  if ('actor' in cam.lookAt) {
    const tr = trackOf(sh, cam.lookAt.actor);
    if (!tr) throw new Error(`${sh.id}: lookAt aktörü yok (${cam.lookAt.actor})`);
    const p = actorPos(tr, f);
    look = [
      p.x + (cam.lookAt.dx ?? 0),
      (tr.baseY ?? 0) + (cam.lookAt.dy ?? 1.4),
      p.z + (cam.lookAt.dz ?? 0),
    ];
  } else {
    look = [...cam.lookAt.point] as V3;
  }
  const fov = cam.fovTo !== undefined ? lerp(cam.fov, cam.fovTo, e) : cam.fov;

  const shake = cam.shake ?? 0;
  if (shake > 0) {
    const t0 = sh.fx?.explosionAt ?? 0;
    const sf = f - t0;
    if (sf >= 0) {
      const amp = shake * Math.exp(-sf / 20);
      const j = (ph: number, s: number): V3 => [
        Math.sin(f * 2.9 + ph) * 0.22 * amp * s,
        Math.sin(f * 3.7 + 1.3 + ph) * 0.14 * amp * s,
        Math.sin(f * 2.3 + 0.7 + ph) * 0.06 * amp * s,
      ];
      const jp = j(0, 1);
      const jl = j(1.9, 0.6);
      pos = [pos[0] + jp[0], pos[1] + jp[1], pos[2] + jp[2]];
      look = [look[0] + jl[0], look[1] + jl[1], look[2] + jl[2]];
    }
  }
  return {pos, lookAt: look, fov};
}

/** Kameradan bir aktöre giden çizgiye giren obje id'leri (render'da gizlenir). */
export function occludedProps(sh: Shot, f: number): Set<string> {
  const out = new Set<string>();
  const boxes = propAABBs(sh.diorama);
  if (boxes.length === 0) return out;
  const cam = camAt(sh, f);
  for (const tr of sh.tracks) {
    const st = computeActor(tr, f, cam.pos[0], cam.pos[2]);
    if (st.hidden) continue;
    const head: V3 = [st.x, st.yOffset + 1.65 * st.scale, st.z];
    for (const b of boxes) {
      const t = segAABB(cam.pos, head, b);
      if (t !== null && t < 0.97) out.add(b.id);
    }
  }
  return out;
}

/** Altyazı penceresi (shot içi kare). Kural: karakter kadraja girip oturduktan 6 kare sonra. */
export function subWindow(sh: Shot): {start: number; end: number} | null {
  if (!sh.sub) return null;
  const tr = trackOf(sh, sh.sub.afterActor);
  const enterAt = tr?.enterAt ?? 0;
  const start = enterAt + (sh.sub.gap ?? 6);
  const dur = sh.sub.dur ?? sh.dur - 2 - start;
  return {start, end: start + dur};
}

export function wordsOf(text: string): string[] {
  return text
    .replace(/\*/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

/** Aktörün o karedeki dünya noktaları (kafa + tam gövde köşeleri). */
export function actorPoints(sh: Shot, tr: Track, f: number, camPos: V3) {
  const st = computeActor(tr, f, camPos[0], camPos[2]);
  const s = st.scale;
  const hw = 0.29 * s;
  const y0 = st.yOffset;
  const head: V3[] = [];
  const body: V3[] = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (const sy of [-1, 1]) {
        head.push([st.x + sx * hw, y0 + 1.65 * s + sy * hw, st.z + sz * hw]);
      }
    }
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (const y of [0, 1.95]) {
        body.push([st.x + sx * 0.34 * s, y0 + y * s, st.z + sz * 0.3 * s]);
      }
    }
  }
  return {st, headCenter: [st.x, y0 + 1.65 * s, st.z] as V3, head, body};
}

export {smoothstep};
