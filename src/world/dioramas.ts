import type {AABB} from '../lib/geom.ts';

export type PropKind = 'house' | 'tree' | 'fence' | 'lamp' | 'fountain' | 'well';

export type Prop = {
  id: string;
  kind: PropKind;
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  rotY?: number;
  occluder?: boolean;
  variant?: number;
};

export type DioramaName = 'square' | 'road' | 'well';

export const DIORAMAS: Record<DioramaName, {props: Prop[]}> = {
  // Köy meydanı — gündüz / gün batımı. Tüm prop'lar z <= -4 (karakterlerin arkası).
  square: {
    props: [
      {id: 'sq-h1', kind: 'house', x: -9.5, z: -13, w: 5, h: 4.2, d: 4, rotY: 0.08, occluder: true, variant: 0},
      {id: 'sq-h2', kind: 'house', x: -3, z: -15, w: 5.5, h: 4.6, d: 4.2, rotY: -0.04, occluder: true, variant: 1},
      {id: 'sq-h3', kind: 'house', x: 4.5, z: -14, w: 5, h: 4.0, d: 4, rotY: 0.05, occluder: true, variant: 2},
      {id: 'sq-h4', kind: 'house', x: 11, z: -13.5, w: 5.5, h: 4.5, d: 4.2, rotY: -0.06, occluder: true, variant: 3},
      {id: 'sq-t1', kind: 'tree', x: -12, z: -7.5, w: 2.6, h: 4.8, d: 2.6, occluder: true, variant: 0},
      {id: 'sq-t2', kind: 'tree', x: -6.5, z: -9, w: 2.6, h: 4.6, d: 2.6, occluder: true, variant: 1},
      {id: 'sq-t3', kind: 'tree', x: 7.5, z: -8, w: 2.6, h: 4.9, d: 2.6, occluder: true, variant: 0},
      {id: 'sq-t4', kind: 'tree', x: 13, z: -7, w: 2.6, h: 4.6, d: 2.6, occluder: true, variant: 1},
      {id: 'sq-t5', kind: 'tree', x: -15, z: -12, w: 2.8, h: 5.0, d: 2.8, occluder: true, variant: 0},
      {id: 'sq-t6', kind: 'tree', x: 16, z: -11, w: 2.8, h: 5.0, d: 2.8, occluder: true, variant: 1},
      {id: 'sq-f1', kind: 'fence', x: -6.5, z: -11.5, w: 4.5, h: 1.1, d: 0.35, variant: 0},
      {id: 'sq-f2', kind: 'fence', x: 0.5, z: -11.5, w: 4.5, h: 1.1, d: 0.35, variant: 0},
      {id: 'sq-f3', kind: 'fence', x: 7.5, z: -11.5, w: 4.5, h: 1.1, d: 0.35, variant: 0},
      {id: 'sq-l1', kind: 'lamp', x: -7, z: -5.4, w: 0.5, h: 3.0, d: 0.5},
      {id: 'sq-l2', kind: 'lamp', x: 7, z: -5.4, w: 0.5, h: 3.0, d: 0.5},
      {id: 'sq-fountain', kind: 'fountain', x: 0, z: -4.2, w: 2.6, h: 1.9, d: 1.8},
    ],
  },
  // Gece yolu + Demir'in evi
  road: {
    props: [
      {id: 'rd-house', kind: 'house', x: 4, z: -5.5, w: 5.5, h: 4.4, d: 4.5, occluder: true, variant: 4},
      {id: 'rd-t1', kind: 'tree', x: -9, z: -6.5, w: 2.6, h: 4.8, d: 2.6, occluder: true, variant: 0},
      {id: 'rd-t2', kind: 'tree', x: 11, z: -7.5, w: 2.6, h: 4.6, d: 2.6, occluder: true, variant: 1},
      {id: 'rd-t3', kind: 'tree', x: -15, z: -8.5, w: 2.8, h: 5.0, d: 2.8, occluder: true, variant: 0},
      {id: 'rd-t4', kind: 'tree', x: 14, z: -9.5, w: 2.8, h: 5.0, d: 2.8, occluder: true, variant: 1},
      {id: 'rd-t5', kind: 'tree', x: -6, z: 11, w: 2.6, h: 4.8, d: 2.6, variant: 0},
      {id: 'rd-t6', kind: 'tree', x: 10, z: 11.5, w: 2.6, h: 4.8, d: 2.6, variant: 1},
      {id: 'rd-l1', kind: 'lamp', x: -2, z: -3.4, w: 0.5, h: 3.0, d: 0.5},
      {id: 'rd-l2', kind: 'lamp', x: -10, z: -3.4, w: 0.5, h: 3.0, d: 0.5},
      {id: 'rd-l3', kind: 'lamp', x: 10.5, z: -3.4, w: 0.5, h: 3.0, d: 0.5},
      {id: 'rd-l4', kind: 'lamp', x: -18, z: -3.4, w: 0.5, h: 3.0, d: 0.5},
      {id: 'rd-f1', kind: 'fence', x: -6, z: -4.2, w: 5, h: 1.1, d: 0.35},
      {id: 'rd-f2', kind: 'fence', x: -14, z: -4.2, w: 5, h: 1.1, d: 0.35},
      {id: 'rd-f3', kind: 'fence', x: 11.5, z: -4.2, w: 5, h: 1.1, d: 0.35},
    ],
  },
  // Kuyu başı — gece, açık alan (ışık sütunu doğrudan kuyudan yukarı)
  well: {
    props: [
      {id: 'wl-well', kind: 'well', x: 0, z: 0, w: 2.7, h: 1.15, d: 2.7},
      {id: 'wl-t1', kind: 'tree', x: -11, z: -11, w: 2.8, h: 5.0, d: 2.8, occluder: true, variant: 0},
      {id: 'wl-t2', kind: 'tree', x: 10, z: -12, w: 2.8, h: 5.0, d: 2.8, occluder: true, variant: 1},
      {id: 'wl-t3', kind: 'tree', x: -14, z: -4, w: 2.8, h: 5.0, d: 2.8, occluder: true, variant: 1},
      {id: 'wl-t4', kind: 'tree', x: 13, z: -5, w: 2.8, h: 5.2, d: 2.8, occluder: true, variant: 0},
      {id: 'wl-t5', kind: 'tree', x: -8, z: -15, w: 3.0, h: 5.4, d: 3.0, occluder: true, variant: 0},
      {id: 'wl-t6', kind: 'tree', x: 16, z: -10, w: 3.0, h: 5.2, d: 3.0, occluder: true, variant: 1},
    ],
  },
};

/** Sadece engel olabilecek prop'ların AABB'leri (kamera→karakter çizgisi için). */
export function propAABBs(name: DioramaName): AABB[] {
  return DIORAMAS[name].props
    .filter((p) => p.occluder)
    .map((p) => ({
      id: p.id,
      min: [p.x - p.w / 2, 0, p.z - p.d / 2] as [number, number, number],
      max: [p.x + p.w / 2, p.h, p.z + p.d / 2] as [number, number, number],
    }));
}
