import type {ExprName} from '../characters/expressions.ts';

export type CharacterLook = {
  id: string;
  shirt: string;
  pants: string;
  skin: string;
  hair: string;
  shoes?: string;
  halo?: boolean;
  hood?: boolean;
  female?: boolean;
  scale?: number;
};

export type IconKind = '!' | '?' | 'cloud' | 'spark' | 'shh';

export type RimSpec = {color: string; intensity: number};

export type FaceDir = 'camera' | 'front' | 'back' | 'left' | 'right' | number;

export type Track = {
  id: string;
  look: CharacterLook;
  from: [number, number];
  to?: [number, number];
  baseY?: number;
  face?: FaceDir;
  faceEnd?: FaceDir;
  expr: ExprName;
  exprEnd?: ExprName;
  exprAt?: number;
  exprDur?: number;
  walk?: [number, number];
  enterAt?: number;
  exitAt?: number;
  jumpAt?: number;
  jumpHeight?: number;
  wave?: boolean;
  armsUp?: boolean;
  sack?: boolean;
  flower?: string;
  icon?: IconKind;
  iconAt?: number;
  iconX?: number;
  iconY?: number;
  headYaw?: number;
  headYawAt?: number;
  headPitch?: number;
  rim?: RimSpec;
};

export type ActorState = {
  id: string;
  look: CharacterLook;
  x: number;
  yOffset: number;
  z: number;
  rotY: number;
  scale: number;
  expr: ExprName;
  exprFrom: ExprName;
  exprT: number;
  walk: number;
  walkRate: number;
  wave: number;
  armsUp: number;
  sack: boolean;
  flower: string | null;
  hidden: boolean;
  headYaw: number;
  headPitch: number;
  icon: IconKind | null;
  iconAge: number;
  iconX: number;
  iconY: number;
  jumpAge: number;
  jumpHeight: number;
  pale: number;
  haloDim: number;
  rim: RimSpec | null;
};

export type TrackFx = {pale?: number; haloDim?: number};

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const smoothstep = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

export const easeInOutCubic = (t: number) => {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

export const backOut = (t: number) => {
  const c = clamp(t, 0, 1);
  const s = 1.70158;
  return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2);
};

export const BACK_OUT_CAP = backOut(0.6); // pop zirvesi (~1.1)

export function lerpAngle(a: number, b: number, t: number) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

export function dirAngle(dir: FaceDir, x: number, z: number, camX: number, camZ: number): number {
  if (typeof dir === 'number') return dir;
  switch (dir) {
    case 'front':
      return 0;
    case 'back':
      return Math.PI;
    case 'left':
      return -Math.PI / 2;
    case 'right':
      return Math.PI / 2;
    case 'camera':
    default:
      return Math.atan2(camX - x, camZ - z);
  }
}

/** Hareket ilerlemesi (0..1) + konum. Kameradan bağımsız. */
export function actorPos(track: Track, f: number) {
  const from = track.from;
  const to = track.to ?? track.from;
  let p = 1;
  if (track.walk) {
    const [a, b] = track.walk;
    p = smoothstep((f - a) / Math.max(1, b - a));
  }
  return {
    x: from[0] + (to[0] - from[0]) * p,
    z: from[1] + (to[1] - from[1]) * p,
    p,
  };
}

export function computeActor(
  track: Track,
  f: number,
  camX: number,
  camZ: number,
  fx: TrackFx = {},
): ActorState {
  const enterAt = track.enterAt ?? 0;
  const exitAt = track.exitAt ?? Infinity;
  const hidden = f < enterAt || f > exitAt;

  const pos = actorPos(track, f);
  const x = pos.x;
  const z = pos.z;

  // yürüme ağırlığı (4 karede girer, 4 karede çıkar)
  let walk = 0;
  let walkRate = 1;
  if (track.walk) {
    const [a, b] = track.walk;
    walk = clamp((f - a + 2) / 4, 0, 1) * clamp((b - f + 2) / 4, 0, 1);
    const from = track.from;
    const to = track.to ?? track.from;
    const dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const secs = Math.max(1, b - a) / 30;
    walkRate = clamp((dist / secs) / 3.2, 0.5, 1.35);
  }

  // yön
  const dir = track.face ?? 'camera';
  let rotY = dirAngle(dir, x, z, camX, camZ);
  if (track.faceEnd !== undefined) {
    const d2 = dirAngle(track.faceEnd, x, z, camX, camZ);
    rotY = lerpAngle(rotY, d2, smoothstep(pos.p));
  }

  // ifade geçişi
  const exprDur = track.exprDur ?? 7;
  let exprFrom: ExprName = track.expr;
  let expr: ExprName = track.expr;
  let exprT = 1;
  if (track.exprEnd && f >= (track.exprAt ?? 0)) {
    exprFrom = track.expr;
    expr = track.exprEnd;
    exprT = easeInOutCubic(clamp((f - (track.exprAt ?? 0)) / exprDur, 0, 1));
  }

  // zıplama (4 ön hazırlık, 10 havada, 8 iniş)
  const jumpAt = track.jumpAt;
  const jumpAge = jumpAt !== undefined && f >= jumpAt ? f - jumpAt : -1;
  const jumpHeight = track.jumpHeight ?? 0.55;
  let jumpY = 0;
  if (jumpAge >= 4 && jumpAge < 14) {
    const t = (jumpAge - 4) / 10;
    jumpY = 4 * t * (1 - t) * jumpHeight;
  }

  // kafa çevirme
  const hy = track.headYaw ?? 0;
  const hyAt = track.headYawAt ?? 0;
  const headYaw = hy * smoothstep(clamp((f - hyAt) / 10, 0, 1));

  // ikon
  const icon = track.icon ?? null;
  const iconX = track.iconX ?? 0;
  const iconY = track.iconY ?? 2.55;
  const iconAt = track.iconAt ?? enterAt;
  const iconAge = icon && f >= iconAt ? f - iconAt : -1;

  const rim = track.rim ?? null;

  return {
    id: track.id,
    look: track.look,
    x,
    yOffset: (track.baseY ?? 0) + jumpY,
    z,
    rotY,
    scale: track.look.scale ?? 1,
    expr,
    exprFrom,
    exprT,
    walk,
    walkRate,
    wave: track.wave ? 1 : 0,
    armsUp: track.armsUp ? 1 : 0,
    sack: !!track.sack,
    flower: track.flower ?? null,
    hidden,
    headYaw,
    headPitch: track.headPitch ?? 0,
    icon,
    iconAge,
    iconX,
    iconY,
    jumpAge,
    jumpHeight,
    pale: fx.pale ?? 0,
    haloDim: fx.haloDim ?? 0,
    rim,
  };
}
