export type V3 = [number, number, number];

export type AABB = {id: string; min: V3; max: V3};

export const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul3 = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Doğru parçası (o→p) ile eksen-hizalı kutu kesişimi. Kesişim yoksa null, varsa t (0..1). */
export function segAABB(o: V3, p: V3, box: AABB): number | null {
  let tmin = 0;
  let tmax = 1;
  for (let i = 0; i < 3; i++) {
    const d = p[i] - o[i];
    if (Math.abs(d) < 1e-9) {
      if (o[i] < box.min[i] || o[i] > box.max[i]) return null;
    } else {
      let t1 = (box.min[i] - o[i]) / d;
      let t2 = (box.max[i] - o[i]) / d;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
  }
  return tmin;
}

export type CamView = {pos: V3; lookAt: V3; fov: number; aspect?: number};

export type Projected = {x: number; y: number; depth: number};

/** Perspektif projeksiyon — ekran koordinatı 0..1 (y=0 üst). */
export function projectPoint(cam: CamView, p: V3): Projected {
  const aspect = cam.aspect ?? 9 / 16;
  const f = norm(sub3(cam.lookAt, cam.pos));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const v = sub3(p, cam.pos);
  const xc = dot(v, r);
  const yc = dot(v, u);
  const zc = dot(v, f);
  const th = Math.tan(((cam.fov * Math.PI) / 180) / 2);
  const nx = xc / (zc * th * aspect);
  const ny = yc / (zc * th);
  return {x: (nx + 1) / 2, y: (1 - ny) / 2, depth: zc};
}

export type ScreenBox = {minX: number; maxX: number; minY: number; maxY: number; depth: number};

/** Dünya noktası kümesinin ekran sınır kutusu. */
export function screenBounds(cam: CamView, points: V3[]): ScreenBox {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let depth = Infinity;
  for (const p of points) {
    const q = projectPoint(cam, p);
    minX = Math.min(minX, q.x);
    maxX = Math.max(maxX, q.x);
    minY = Math.min(minY, q.y);
    maxY = Math.max(maxY, q.y);
    depth = Math.min(depth, q.depth);
  }
  return {minX, maxX, minY, maxY, depth};
}
