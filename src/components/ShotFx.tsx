import React from 'react';
import * as THREE from 'three';
import type {Shot} from '../lib/timeline';
import {smoothstep, clamp, actorPos} from '../lib/anim';

const GROUND_CUBES = Array.from({length: 18}, (_, i) => {
  const a = i * 0.37 + 0.2;
  const r = 2.1 + ((i * 7) % 10) * 0.26;
  return {x: Math.cos(a) * r, z: Math.sin(a) * r, size: 0.3 + ((i * 5) % 4) * 0.12, ph: i * 1.7};
});

const PARTS = Array.from({length: 32}, (_, i) => {
  let seed = i * 9301 + 49297;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return {
    a: rnd() * Math.PI * 2,
    vx: 0.06 + rnd() * 0.22,
    vy: 0.1 + rnd() * 0.26,
    size: 0.18 + rnd() * 0.3,
    spin: (rnd() - 0.5) * 0.5,
    color: ['#ffffff', '#cfe6ff', '#8fb8ff', '#ffd98a', '#9aa3b8'][i % 5],
  };
});

const SMOKE = Array.from({length: 10}, (_, i) => {
  const a = i * 0.63 + 0.3;
  const r = 0.5 + (i % 4) * 0.45;
  return {x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0.7 + (i % 3) * 0.35, size: 0.9 + (i % 4) * 0.3, ph: i * 1.3};
});

const SPLASH = Array.from({length: 10}, (_, i) => ({
  a: i * 0.63 + 0.2,
  ph: (i * 5) % 14,
  sp: 0.11 + (i % 3) * 0.025,
}));

const RISERS = Array.from({length: 6}, (_, i) => ({ox: i % 2 ? 0.14 : -0.14, ph: i * 0.17, sz: 0.1 + (i % 3) * 0.03}));

/** Sahneye özel efektler: kuyu ışık sütunu, zemin küpleri, patlama, duman, çeşme, çuval parıltısı, gölge. */
export const ShotFx: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const fx = shot.fx;
  if (!fx) return null;
  const dur = Math.max(1, shot.dur - 1);
  const out: React.ReactNode[] = [];

  // --- Kuyu ışık sütunu ---
  if (fx.beam && fx.beam > 0) {
    const ramp = shot.id === '7A' ? 0.35 + 0.85 * (f / dur) : 1;
    const beam = fx.beam * ramp;
    out.push(
      <group key="beam">
        <mesh position={[0, 10.4, 0]}>
          <cylinderGeometry args={[0.78, 0.98, 18.5, 14, 1, true]} />
          <meshBasicMaterial
            color="#bfe2ff"
            transparent
            opacity={0.34 * beam}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            fog={false}
          />
        </mesh>
        <mesh position={[0, 10.4, 0]}>
          <cylinderGeometry args={[0.4, 0.55, 18.5, 10, 1, true]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.22 * beam}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            fog={false}
          />
        </mesh>
        <mesh position={[0, 1.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.0, 24]} />
          <meshBasicMaterial
            color="#d6ecff"
            transparent
            opacity={0.8 * beam}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            fog={false}
          />
        </mesh>
        <pointLight position={[0, 3.2, 0]} color="#bfe2ff" intensity={36 * beam} distance={18} decay={2} />
      </group>,
    );
  }

  // --- Kuyu çevresi zemin küpleri ---
  if (fx.cubes && fx.cubes > 0.05) {
    const tremor = fx.tremor ?? 0;
    const rise = fx.rise ? fx.rise * smoothstep(f / dur) : 0;
    const vis = fx.cubes;
    out.push(
      <group key="cubes">
        {GROUND_CUBES.map((c, i) => {
          const wob = Math.sin(f * 0.9 + c.ph);
          const y =
            0.02 +
            c.size / 2 +
            rise * (1.6 + (i % 5) * 0.35) +
            tremor * wob * (0.05 + rise * 0.22);
          const rx = tremor * Math.sin(f * 1.1 + c.ph) * 0.16 + rise * Math.sin(f * 0.3 + i) * 0.5;
          const rz = tremor * Math.cos(f * 0.8 + c.ph * 1.3) * 0.16 + rise * (i % 3) * 0.2;
          return (
            <mesh key={i} position={[c.x, y, c.z]} rotation={[rx, i * 0.6, rz]}>
              <boxGeometry args={[c.size, c.size, c.size]} />
              <meshStandardMaterial
                color="#8a94b8"
                emissive="#2a55b0"
                emissiveIntensity={0.3 + tremor * 0.35}
                roughness={0.7}
                transparent
                opacity={vis}
              />
            </mesh>
          );
        })}
      </group>,
    );
  }

  // --- Patlama (7B) ---
  if (fx.explosionAt !== undefined) {
    const e = f - fx.explosionAt;
    if (e >= 0) {
      out.push(
        <pointLight
          key="boom-light"
          position={[0, 2.2, 0]}
          color="#cfe0ff"
          intensity={Math.max(8, 170 * Math.exp(-e / 9))}
          distance={34}
          decay={2}
        />,
      );
      if (e < 10) {
        const sc = 0.6 + e * 1.5;
        out.push(
          <mesh key="boom-flash" position={[0, 1.6, 0]} scale={[sc, sc, sc]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={1 - e / 10} fog={false} depthWrite={false} />
          </mesh>,
        );
      }
      if (e < 22) {
        const sc = 1.0 + e * 0.12;
        out.push(
          <mesh key="boom-core" position={[0, 1.6, 0]} scale={[sc, sc, sc]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshBasicMaterial
              color="#ffe6a8"
              transparent
              opacity={0.9 * (1 - e / 22)}
              blending={THREE.AdditiveBlending}
              fog={false}
              depthWrite={false}
            />
          </mesh>,
        );
      }
      if (e < 34) {
        const r = 0.8 + e * 0.42;
        out.push(
          <mesh key="boom-ring" position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.16, 8, 40]} />
            <meshBasicMaterial
              color="#cfe6ff"
              transparent
              opacity={0.85 * (1 - e / 34)}
              blending={THREE.AdditiveBlending}
              fog={false}
              depthWrite={false}
            />
          </mesh>,
        );
      }
      if (e < 58) {
        out.push(
          <group key="boom-parts">
            {PARTS.map((p, i) => {
              const x = Math.cos(p.a) * p.vx * e;
              const z = Math.sin(p.a) * p.vx * e;
              const y = 1.1 + p.vy * e - 0.0085 * e * e;
              if (y < -0.5) return null;
              return (
                <mesh
                  key={i}
                  position={[x, Math.max(0.1, y), z]}
                  rotation={[p.spin * e, p.spin * e * 0.7, i]}
                  scale={[p.size, p.size, p.size]}
                >
                  <boxGeometry args={[1, 1, 1]} />
                  <meshBasicMaterial color={p.color} transparent opacity={clamp(1 - e / 58, 0, 1)} fog={false} />
                </mesh>
              );
            })}
          </group>,
        );
      }
      if (e < 50) {
        out.push(
          <group key="boom-smoke">
            {SMOKE.map((s, i) => {
              const sc = (1 + e * 0.07) * s.size;
              return (
                <mesh key={i} position={[s.x * (1 + e * 0.04), s.y + e * 0.045, s.z * (1 + e * 0.04)]} scale={[sc, sc, sc]}>
                  <sphereGeometry args={[1, 10, 8]} />
                  <meshBasicMaterial
                    color="#9aa3b8"
                    transparent
                    opacity={0.5 * clamp(1 - e / 50, 0, 1)}
                    depthWrite={false}
                    fog={false}
                  />
                </mesh>
              );
            })}
          </group>,
        );
      }
    }
  }

  // --- 7C artık duman ---
  if (fx.smoke) {
    const o = 0.42 * clamp(1 - f / fx.smoke, 0, 1);
    if (o > 0.01) {
      out.push(
        <group key="res-smoke">
          {SMOKE.map((s, i) => {
            const sc = s.size * (1.2 + f * 0.02);
            return (
              <mesh key={i} position={[s.x * 1.7, 0.6 + s.y * 0.5 + f * 0.03, s.z * 1.7]} scale={[sc, sc * 0.8, sc]}>
                <sphereGeometry args={[1, 10, 8]} />
                <meshBasicMaterial color="#9aa3b8" transparent opacity={o} depthWrite={false} fog={false} />
              </mesh>
            );
          })}
        </group>,
      );
    }
  }

  // --- 1C büyüyen gölge ---
  if (fx.shadowGrow) {
    const g = smoothstep(f / dur);
    const sc = 0.3 + g * 1.35;
    out.push(
      <mesh key="shadow-grow" position={[-0.35 + (0.35 * g), 0.035, -1.5]} rotation={[-Math.PI / 2, 0, 0]} scale={[sc, sc * 1.5, 1]}>
        <circleGeometry args={[1.6, 28]} />
        <meshBasicMaterial color="#140c1a" transparent opacity={0.42 * g} depthWrite={false} />
      </mesh>,
    );
  }

  // --- 5B gölge lekesi ---
  if (fx.shadowPatch) {
    const [sx, sz] = fx.shadowPatch;
    out.push(
      <mesh key="shadow-patch" position={[sx, 0.035, sz]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.55, 28]} />
        <meshBasicMaterial color="#101826" transparent opacity={0.42} depthWrite={false} />
      </mesh>,
    );
  }

  // --- 4B çeşme fışkırması ---
  if (fx.fountain === 'burst') {
    const bt = f - (fx.burstAt ?? 0);
    if (bt >= 0) {
      const grow = clamp(bt / 10, 0, 1);
      out.push(
        <group key="burst" position={[0, 0, -4.2]}>
          {[0, 1, 2, 3].map((i) => {
            const h = grow * (0.85 + 0.25 * Math.sin(f * 0.5 + i * 1.6));
            return (
              <mesh key={i} position={[(i - 1.5) * 0.14, 1.95 + h / 2, (i % 2 ? 0.1 : -0.1)]}>
                <boxGeometry args={[0.16, h, 0.16]} />
                <meshBasicMaterial color="#a8e0ff" transparent opacity={0.9} fog={false} />
              </mesh>
            );
          })}
          {SPLASH.map((s, i) => {
            const age = (bt + s.ph) % 14;
            const x = Math.cos(s.a) * s.sp * age * 7;
            const z = Math.sin(s.a) * s.sp * age * 7;
            const y = 2.9 + 0.17 * age - 0.018 * age * age;
            if (y < 1.9) return null;
            return (
              <mesh key={`sp-${i}`} position={[x, y, z]} scale={[0.16, 0.16, 0.16]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshBasicMaterial color="#bde6ff" transparent opacity={1 - age / 14} fog={false} />
              </mesh>
            );
          })}
          <pointLight position={[0, 3.0, 0]} color="#9fd8ff" intensity={14} distance={10} decay={2} />
        </group>,
      );
    }
  }

  // --- 3C çuval parıltısı (mavi ışık sızıntısı) ---
  if (fx.sackGlow) {
    const tr = shot.tracks.find((t) => t.id === 'demir');
    if (tr) {
      const p = actorPos(tr, f);
      // demir 'left' bakıyor: sırtı +X yönünde → çuval dünya koordinatı (x+0.5, z)
      const sx = p.x + 0.5;
      const sz = p.z;
      const pulse = 0.75 + 0.25 * Math.sin(f * 0.35);
      out.push(
        <group key="sack-glow">
          <pointLight position={[sx, 1.35, sz + 0.35]} color="#5fb4ff" intensity={9 * pulse} distance={5} decay={2} />
          <mesh position={[sx, 1.62, sz]}>
            <boxGeometry args={[0.16, 0.12, 0.16]} />
            <meshBasicMaterial color="#9fd4ff" transparent opacity={0.9 * pulse} fog={false} />
          </mesh>
          {RISERS.map((r, i) => {
            const pr = ((f * 0.022 + r.ph) % 1 + 1) % 1;
            return (
              <mesh key={i} position={[sx + r.ox + Math.sin(f * 0.2 + i) * 0.05, 1.5 + pr * 1.15, sz + (i % 2 ? 0.12 : -0.08)]} scale={[r.sz, r.sz, r.sz]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshBasicMaterial
                  color="#7cc4ff"
                  transparent
                  opacity={(1 - pr) * 0.9}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  fog={false}
                />
              </mesh>
            );
          })}
        </group>,
      );
    }
  }

  return <>{out}</>;
};
