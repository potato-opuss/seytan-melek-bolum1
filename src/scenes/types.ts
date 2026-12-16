import {Color} from 'three';
import {CameraView} from '../components/Stage';
import {ActorBase} from '../lib/anim';
import {FPS} from '../lib/timing';
import {EnvName} from '../world/env';
import {ForegroundItem} from '../world/Village';

export type SceneSpec = {
  id: number;
  env: EnvName;
  actors: ActorBase[];
  camera: (frame: number, dur: number) => CameraView;
  foreground?: ForegroundItem[];
  litLamps?: number[];
  water?: (frame: number) => number;
  wellGlow?: (frame: number) => number;
  ripple?: (frame: number) => number;
  dim?: (frame: number) => number;
  flash?: (frame: number) => number;
  blackout?: (frame: number) => number;
  endTitleText?: string;
  endTitleStart?: number;
  topTitle?: string;
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const deg = (d: number) => (d * Math.PI) / 180;
export const sec = (s: number, fps = FPS) => Math.round(s * fps);
export const faceTo = (from: [number, number], to: [number, number]) =>
  Math.atan2(to[0] - from[0], to[1] - from[1]);

export const colorMix = (a: string, b: string, t: number) => {
  const c = new Color(a).lerp(new Color(b), clamp01(t));
  return '#' + c.getHexString();
};
