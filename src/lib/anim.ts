import {ExprName} from '../characters/expressions';

export type Vec2 = [number, number];
export type EaseName = 'linear' | 'inOut' | 'out' | 'in' | 'backOut';

export const EASE: Record<EaseName, (t: number) => number> = {
  linear: (t) => t,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
  backOut: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
};

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => clamp(v, 0, 1);

export type CharacterLook = {
  id: string;
  shirt: string;
  pants: string;
  skin: string;
  hair: string;
  shoes?: string;
  hood?: boolean; // Demir kapüşonu
  halo?: boolean; // Ali halkası
  scale?: number;
  female?: boolean;
};

export type Action =
  | {type: 'move'; start: number; dur: number; to: Vec2; face?: number; ease?: EaseName}
  | {type: 'turn'; start: number; dur: number; to: number; ease?: EaseName}
  | {type: 'head'; start: number; dur: number; yaw?: number; pitch?: number; ease?: EaseName}
  | {type: 'expr'; start: number; expr: ExprName}
  | {type: 'wave'; start: number; dur: number}
  | {type: 'arms'; start: number; dur: number; hold?: boolean} // hold: süre bitince de havada kalır
  | {type: 'jump'; start: number; dur: number; height?: number}
  | {type: 'talk'; start: number; dur: number}
  | {type: 'sack'; start: number; on: boolean}
  | {type: 'hide'; start: number; hidden: boolean};

export type ActorBase = {
  look: CharacterLook;
  x: number;
  z: number;
  rotY?: number;
  headYaw?: number;
  headPitch?: number;
  expr: ExprName;
  sack?: boolean;
  hidden?: boolean;
  actions?: Action[];
};

export type ActorState = {
  look: CharacterLook;
  x: number;
  z: number;
  rotY: number;
  headYaw: number;
  headPitch: number;
  expr: ExprName;
  exprFrom: ExprName;
  exprT: number; // 0..1 (7 karede geçiş)
  talk: number; // 0..1
  wave: number; // 0..1
  armsUp: number; // 0..1
  yOffset: number;
  walk: number; // 0..1
  walkRate: number; // 0 yürüme .. 1 koşma
  sack: boolean;
  hidden: boolean;
};

const SMOOTH_FRAMES = 7; // ifade geçişi ~7 kare

function envelope(frame: number, start: number, dur: number, edge = 7): number {
  if (frame < start || frame > start + dur) return 0;
  const inT = clamp01((frame - start) / edge);
  const outT = clamp01((start + dur - frame) / edge);
  const v = Math.min(inT, outT);
  return v * v * (3 - 2 * v);
}

/** Aksiyon listesini saf fonksiyonla, verilen kareye göre değerlendirir. */
export function evaluateActor(base: ActorBase, frame: number): ActorState {
  let x = base.x;
  let z = base.z;
  let rotY = base.rotY ?? 0;
  let headYaw = base.headYaw ?? 0;
  let headPitch = base.headPitch ?? 0;
  let expr: ExprName = base.expr;
  let exprFrom: ExprName = base.expr;
  let exprAt = -1000;
  let talk = 0;
  let wave = 0;
  let armsUp = 0;
  let yOffset = 0;
  let walk = 0;
  let walkRate = 0;
  let sack = !!base.sack;
  let hidden = !!base.hidden;

  const actions = [...(base.actions ?? [])].sort((a, b) => a.start - b.start);

  for (const a of actions) {
    switch (a.type) {
      case 'move': {
        const fromX = x;
        const fromZ = z;
        const fromRot = rotY;
        if (frame >= a.start) {
          const t = clamp01((frame - a.start) / Math.max(a.dur, 1));
          const e = EASE[a.ease ?? 'inOut'](t);
          x = lerp(fromX, a.to[0], e);
          z = lerp(fromZ, a.to[1], e);
          if (a.face !== undefined) {
            const turnDur = Math.min(a.dur * 0.3, 16);
            const tt = clamp01((frame - a.start) / Math.max(turnDur, 1));
            rotY = fromRot + (a.face - fromRot) * EASE.inOut(tt);
          }
          if (frame <= a.start + a.dur) {
            const dist = Math.hypot(a.to[0] - fromX, a.to[1] - fromZ);
            const speed = dist / Math.max(a.dur, 1); // birim/kare
            walk = envelope(frame, a.start, a.dur, 8);
            walkRate = clamp01((speed - 0.02) / 0.08);
          }
        }
        break;
      }
      case 'turn': {
        const fromRot = rotY;
        if (frame >= a.start) {
          const t = clamp01((frame - a.start) / Math.max(a.dur, 1));
          rotY = fromRot + (a.to - fromRot) * EASE[a.ease ?? 'inOut'](t);
        }
        break;
      }
      case 'head': {
        const fy = headYaw;
        const fp = headPitch;
        if (frame >= a.start) {
          const t = clamp01((frame - a.start) / Math.max(a.dur, 1));
          const e = EASE[a.ease ?? 'inOut'](t);
          if (a.yaw !== undefined) headYaw = lerp(fy, a.yaw, e);
          if (a.pitch !== undefined) headPitch = lerp(fp, a.pitch, e);
        }
        break;
      }
      case 'expr': {
        if (frame >= a.start && a.expr !== expr) {
          exprFrom = expr;
          expr = a.expr;
          exprAt = a.start;
        }
        break;
      }
      case 'wave': {
        wave = Math.max(wave, envelope(frame, a.start, a.dur, 8));
        break;
      }
      case 'arms': {
        const e = a.hold
          ? frame >= a.start
            ? envelope(frame, a.start, 10, 8)
            : 0
          : envelope(frame, a.start, a.dur, 8);
        armsUp = Math.max(armsUp, e);
        break;
      }
      case 'jump': {
        if (frame >= a.start && frame <= a.start + a.dur) {
          const t = clamp01((frame - a.start) / a.dur);
          yOffset = Math.sin(Math.PI * t) * (a.height ?? 0.35);
        }
        break;
      }
      case 'talk': {
        talk = Math.max(talk, envelope(frame, a.start, a.dur, 4));
        break;
      }
      case 'sack': {
        if (frame >= a.start) sack = a.on;
        break;
      }
      case 'hide': {
        if (frame >= a.start) hidden = a.hidden;
        break;
      }
    }
  }

  const exprT = clamp01((frame - exprAt) / SMOOTH_FRAMES);
  return {
    look: base.look,
    x,
    z,
    rotY,
    headYaw,
    headPitch,
    expr,
    exprFrom,
    exprT,
    talk,
    wave,
    armsUp,
    yOffset,
    walk,
    walkRate,
    sack,
    hidden,
  };
}
