import React from 'react';
import * as THREE from 'three';
import type {EnvPreset} from './env';
import {DIORAMAS, type DioramaName, type Prop} from './dioramas';

const WALLS = ['#e8d5b5', '#d9c2a0', '#cfe0d8', '#e6c9b8', '#525a6a'];
const ROOFS = ['#b5533c', '#8e4633', '#6b4a3a', '#a0522d', '#31394a'];
const GREENS = ['#4f9a4b', '#3f8344', '#5aa84e'];
const WOOD = '#6b4a2e';

const HILLS: {x: number; z: number; sx: number; sy: number; sz: number; far: boolean}[] = [
  {x: -32, z: -48, sx: 18, sy: 6.5, sz: 8, far: true},
  {x: -13, z: -43, sx: 15, sy: 5, sz: 8, far: false},
  {x: 6, z: -46, sx: 16, sy: 6.5, sz: 8, far: true},
  {x: 25, z: -43, sx: 15, sy: 5.2, sz: 8, far: false},
  {x: 43, z: -49, sx: 18, sy: 6.5, sz: 8, far: true},
];

const CLOUDS: {x: number; y: number; w: number}[] = [
  {x: -30, y: 24, w: 9},
  {x: -8, y: 28, w: 11},
  {x: 16, y: 23, w: 8},
  {x: 36, y: 27, w: 10},
];

const STARS = (() => {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({length: 60}, () => ({
    x: (rnd() - 0.5) * 130,
    y: 10 + rnd() * 44,
    z: -58 - rnd() * 10,
    s: 0.2 + rnd() * 0.4,
  }));
})();

const PropMesh: React.FC<{p: Prop; env: EnvPreset; fountain?: 'dry' | 'burst'}> = ({p, env, fountain}) => {
  const v = p.variant ?? 0;
  switch (p.kind) {
    case 'house':
      return (
        <group position={[p.x, 0, p.z]} rotation={[0, p.rotY ?? 0, 0]}>
          <mesh position={[0, p.h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[p.w, p.h, p.d]} />
            <meshStandardMaterial color={WALLS[v % WALLS.length]} roughness={0.9} />
          </mesh>
          <mesh position={[0, p.h + 0.7, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[Math.max(p.w, p.d) * 0.78, 1.7, 4]} />
            <meshStandardMaterial color={ROOFS[v % ROOFS.length]} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.95, p.d / 2 + 0.06]}>
            <boxGeometry args={[0.95, 1.85, 0.14]} />
            <meshStandardMaterial color="#4a3527" roughness={0.95} />
          </mesh>
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * p.w * 0.3, p.h * 0.64, p.d / 2 + 0.04]}>
              <boxGeometry args={[0.75, 0.75, 0.1]} />
              <meshStandardMaterial
                color="#ffd98a"
                emissive="#ffb347"
                emissiveIntensity={env.lampEmissive}
                roughness={0.6}
              />
            </mesh>
          ))}
        </group>
      );
    case 'tree':
      return (
        <group position={[p.x, 0, p.z]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <boxGeometry args={[0.46, 1.8, 0.46]} />
            <meshStandardMaterial color={WOOD} roughness={0.95} />
          </mesh>
          <mesh position={[0, 2.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[p.w, 1.6, p.w]} />
            <meshStandardMaterial color={GREENS[v % GREENS.length]} roughness={0.95} />
          </mesh>
          <mesh position={[0, 3.35, 0]} castShadow>
            <boxGeometry args={[p.w * 0.62, 1.1, p.w * 0.62]} />
            <meshStandardMaterial color={GREENS[(v + 1) % GREENS.length]} roughness={0.95} />
          </mesh>
        </group>
      );
    case 'fence': {
      const posts = Math.max(2, Math.round(p.w / 1.5));
      return (
        <group position={[p.x, 0, p.z]}>
          {Array.from({length: posts + 1}, (_, i) => (
            <mesh key={i} position={[-p.w / 2 + (p.w * i) / posts, p.h / 2, 0]} castShadow>
              <boxGeometry args={[0.16, p.h, 0.16]} />
              <meshStandardMaterial color={WOOD} roughness={0.95} />
            </mesh>
          ))}
          {[0.45, 0.85].map((y) => (
            <mesh key={y} position={[0, y, 0]} castShadow>
              <boxGeometry args={[p.w, 0.14, 0.08]} />
              <meshStandardMaterial color="#7d5838" roughness={0.95} />
            </mesh>
          ))}
        </group>
      );
    }
    case 'lamp':
      return (
        <group position={[p.x, 0, p.z]}>
          <mesh position={[0, 1.3, 0]} castShadow>
            <boxGeometry args={[0.16, 2.6, 0.16]} />
            <meshStandardMaterial color="#2a2d35" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.8, 0]}>
            <boxGeometry args={[0.42, 0.42, 0.42]} />
            <meshStandardMaterial
              color="#ffd98a"
              emissive="#ffb347"
              emissiveIntensity={env.lampEmissive}
              roughness={0.5}
            />
          </mesh>
          {env.lampIntensity > 0 ? (
            <pointLight position={[0, 2.75, 0]} color="#ffbf66" intensity={env.lampIntensity} distance={18} decay={1.4} />
          ) : null}
        </group>
      );
    case 'fountain': {
      const wet = fountain === 'burst';
      return (
        <group position={[p.x, 0, p.z]}>
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.3, 1.38, 0.84, 8]} />
            <meshStandardMaterial color={env.stone} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.86, 0]}>
            <cylinderGeometry args={[1.05, 1.05, 0.08, 8]} />
            <meshStandardMaterial color={wet ? '#6cc4f5' : '#3a3f4a'} roughness={0.45} />
          </mesh>
          <mesh position={[0, 1.25, 0]} castShadow>
            <boxGeometry args={[0.42, 1.0, 0.42]} />
            <meshStandardMaterial color={env.stone} roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.86, 0]} castShadow>
            <boxGeometry args={[1.1, 0.26, 0.9]} />
            <meshStandardMaterial color={env.stone} roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.5, 0.45]}>
            <boxGeometry args={[0.26, 0.26, 0.62]} />
            <meshStandardMaterial color={env.stone} roughness={0.9} />
          </mesh>
        </group>
      );
    }
    case 'well':
      return (
        <group position={[p.x, 0, p.z]}>
          <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.3, 1.4, 1.0, 8]} />
            <meshStandardMaterial color={env.stone} roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.02, 0]}>
            <cylinderGeometry args={[1.02, 1.02, 0.08, 8]} />
            <meshStandardMaterial color="#0d1424" roughness={1} />
          </mesh>
          {[
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ].map(([sx, sz], i) => (
            <mesh key={i} position={[sx * 1.12, 1.45, sz * 1.12]} castShadow>
              <boxGeometry args={[0.26, 0.95, 0.26]} />
              <meshStandardMaterial color={WOOD} roughness={0.95} />
            </mesh>
          ))}
        </group>
      );
    default:
      return null;
  }
};

export const Diorama: React.FC<{
  name: DioramaName;
  env: EnvPreset;
  hidden: Set<string>;
  fountain?: 'dry' | 'burst';
}> = ({name, env, hidden, fountain}) => {
  const sunLen = Math.hypot(env.sunPos[0], env.sunPos[1], env.sunPos[2]) || 1;
  const sunPos: [number, number, number] = [
    (env.sunPos[0] / sunLen) * 56,
    (env.sunPos[1] / sunLen) * 56,
    (env.sunPos[2] / sunLen) * 56,
  ];
  return (
    <group>
      {/* ZEMİN */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color={env.grass} roughness={1} />
      </mesh>
      {name === 'square' ? (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[8, 32]} />
          <meshStandardMaterial color={env.plaza} roughness={0.95} />
        </mesh>
      ) : null}
      {name === 'road' ? (
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[46, 0.04, 4.6]} />
          <meshStandardMaterial color={env.path} roughness={0.95} />
        </mesh>
      ) : null}
      {name === 'well' ? (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[5.5, 32]} />
          <meshStandardMaterial color={env.path} roughness={0.95} />
        </mesh>
      ) : null}

      {/* TEPELER */}
      {HILLS.map((h, i) => (
        <mesh key={`hill-${i}`} position={[h.x, -0.4, h.z]} scale={[h.sx, h.sy, h.sz]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color={h.far ? env.hillFar : env.hill} roughness={1} />
        </mesh>
      ))}

      {/* GÖKYÜZÜ: ay/güneş, bulutlar, yıldızlar */}
      {env.moon.visible ? (
        <group position={env.moon.pos}>
          <mesh>
            <sphereGeometry args={[env.moon.size, 20, 16]} />
            <meshBasicMaterial color={env.moon.color} fog={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[env.moon.size * 2.1, 16, 12]} />
            <meshBasicMaterial color={env.moon.glow} transparent opacity={0.16} fog={false} depthWrite={false} />
          </mesh>
        </group>
      ) : (
        <group position={sunPos}>
          <mesh>
            <sphereGeometry args={[3.2, 20, 16]} />
            <meshBasicMaterial color="#fff2c8" fog={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[6.2, 16, 12]} />
            <meshBasicMaterial color="#ffe0a0" transparent opacity={0.22} fog={false} depthWrite={false} />
          </mesh>
        </group>
      )}

      {CLOUDS.map((c, i) => (
        <group key={`cloud-${i}`} position={[c.x, c.y, -46]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[c.w, 1.1, 2.2]} />
            <meshBasicMaterial color={env.cloud} fog={false} />
          </mesh>
          <mesh position={[c.w * 0.26, 0.6, 0]}>
            <boxGeometry args={[c.w * 0.55, 0.9, 1.8]} />
            <meshBasicMaterial color={env.cloud} fog={false} />
          </mesh>
          <mesh position={[-c.w * 0.24, -0.55, 0]}>
            <boxGeometry args={[c.w * 0.6, 0.7, 1.8]} />
            <meshBasicMaterial color={env.cloud} fog={false} />
          </mesh>
        </group>
      ))}

      {env.starOpacity > 0
        ? STARS.map((s, i) => (
            <mesh key={`star-${i}`} position={[s.x, s.y, s.z]} scale={[s.s, s.s, s.s]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={env.starOpacity} fog={false} />
            </mesh>
          ))
        : null}

      {/* PROPLAR (engel olanlar gizlenir) */}
      {DIORAMAS[name].props.map((p) =>
        hidden.has(p.id) ? null : <PropMesh key={p.id} p={p} env={env} fountain={fountain} />,
      )}
    </group>
  );
};

export const TREE_GREENS = GREENS;
export const THREE_NS = THREE;
