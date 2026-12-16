import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ENVS, EnvName} from './env';

export type ForegroundType = 'tree' | 'fence' | 'bush' | 'rock' | 'lamp';
export type ForegroundItem = {type: ForegroundType; pos: [number, number]; scale?: number; rotY?: number};

type Props = {
  env: EnvName;
  frame: number;
  foreground?: ForegroundItem[];
  litLamps?: number[];
  water?: number; // 0..1 çeşme su seviyesi
  wellGlow?: number; // 0..1 kuyu ışığı
  ripple?: number; // 0..1 kuyudan gelen titreşim
  dim?: number; // 0..1 gölge/karanlık çarpanı
};

/* ---------------- EV ---------------- */
const House: React.FC<{
  pos: [number, number];
  rotY?: number;
  w?: number;
  h?: number;
  d?: number;
  wall: string;
  roof: string;
  door?: string;
  env: EnvName;
}> = ({pos, rotY = 0, w = 3.2, h = 2.6, d = 2.8, wall, roof, door = '#6b4423', env}) => {
  const night = env === 'night';
  const winGlow = night ? 1.8 : env === 'sunset' ? 0.7 : 0.15;
  return (
    <group position={[pos[0], 0, pos[1]]} rotation={[0, rotY, 0]}>
      {/* duvarlar */}
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={wall} roughness={0.95} />
      </mesh>
      {/* çatı tabanı */}
      <mesh position={[0, h + 0.08, 0]} castShadow>
        <boxGeometry args={[w + 0.35, 0.16, d + 0.35]} />
        <meshStandardMaterial color={roof} roughness={0.8} />
      </mesh>
      {/* çatı (4 kenarlı piramit) */}
      <mesh position={[0, h + 0.16 + w * 0.28, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[Math.max(w, d) * 0.78, w * 0.6, 4]} />
        <meshStandardMaterial color={roof} roughness={0.8} flatShading />
      </mesh>
      {/* kapı */}
      <mesh position={[0, 0.66, d / 2 + 0.045]}>
        <boxGeometry args={[0.72, 1.32, 0.08]} />
        <meshStandardMaterial color={door} roughness={0.8} />
      </mesh>
      <mesh position={[0.24, 0.66, d / 2 + 0.1]}>
        <boxGeometry args={[0.09, 0.09, 0.06]} />
        <meshStandardMaterial color="#e2b93b" metalness={0.4} roughness={0.4} />
      </mesh>
      {/* pencereler */}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * (w * 0.28), h * 0.66, d / 2 + 0.045]}>
          <mesh>
            <boxGeometry args={[0.62, 0.62, 0.06]} />
            <meshStandardMaterial
              color={night ? '#ffd98a' : '#bfe4f5'}
              emissive={night ? '#ffc55a' : env === 'sunset' ? '#ff9a4d' : '#000000'}
              emissiveIntensity={winGlow}
              roughness={0.4}
            />
          </mesh>
          {/* pencere çerçevesi */}
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[0.07, 0.62, 0.03]} />
            <meshStandardMaterial color="#f5efe2" />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[0.62, 0.07, 0.03]} />
            <meshStandardMaterial color="#f5efe2" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ---------------- AĞAÇ ---------------- */
const Tree: React.FC<{pos: [number, number]; scale?: number; trunk: string; leaf: string; leafDark: string}> = ({
  pos,
  scale = 1,
  trunk,
  leaf,
  leafDark,
}) => (
  <group position={[pos[0], 0, pos[1]]} scale={scale}>
    <mesh position={[0, 0.85, 0]} castShadow>
      <boxGeometry args={[0.42, 1.7, 0.42]} />
      <meshStandardMaterial color={trunk} roughness={1} />
    </mesh>
    <mesh position={[0, 2.35, 0]} castShadow>
      <boxGeometry args={[1.5, 1.1, 1.5]} />
      <meshStandardMaterial color={leaf} roughness={0.95} flatShading />
    </mesh>
    <mesh position={[0.22, 3.05, -0.05]} castShadow>
      <boxGeometry args={[1.05, 0.8, 1.05]} />
      <meshStandardMaterial color={leafDark} roughness={0.95} flatShading />
    </mesh>
    <mesh position={[-0.5, 2.55, 0.32]} castShadow>
      <boxGeometry args={[0.8, 0.8, 0.8]} />
      <meshStandardMaterial color={leafDark} roughness={0.95} flatShading />
    </mesh>
  </group>
);

/* ---------------- ÇİT ---------------- */
const Fence: React.FC<{from: [number, number]; to: [number, number]; color: string}> = ({from, to, color}) => {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const len = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const posts = Math.max(2, Math.round(len / 1.15) + 1);
  const items = [];
  for (let i = 0; i < posts; i++) {
    const t = i / (posts - 1);
    items.push([from[0] + dx * t, from[1] + dz * t]);
  }
  const cx = (from[0] + to[0]) / 2;
  const cz = (from[1] + to[1]) / 2;
  return (
    <group>
      {items.map(([px, pz], i) => (
        <mesh key={i} position={[px, 0.55, pz]} castShadow>
          <boxGeometry args={[0.16, 1.1, 0.16]} />
          <meshStandardMaterial color={color} roughness={1} />
        </mesh>
      ))}
      <group position={[cx, 0, cz]} rotation={[0, angle, 0]}>
        <mesh position={[0, 0.82, 0]} castShadow>
          <boxGeometry args={[0.1, 0.13, len]} />
          <meshStandardMaterial color={color} roughness={1} />
        </mesh>
        <mesh position={[0, 0.46, 0]} castShadow>
          <boxGeometry args={[0.1, 0.13, len]} />
          <meshStandardMaterial color={color} roughness={1} />
        </mesh>
      </group>
    </group>
  );
};

/* ---------------- FENER DİREĞİ ---------------- */
const Lamp: React.FC<{pos: [number, number]; env: EnvName; frame: number; withLight?: boolean}> = ({
  pos,
  env,
  frame,
  withLight,
}) => {
  const preset = ENVS[env];
  const flicker = 0.94 + 0.06 * Math.sin(frame * 0.21 + pos[0]);
  return (
    <group position={[pos[0], 0, pos[1]]}>
      <mesh position={[0, 1.35, 0]} castShadow>
        <boxGeometry args={[0.13, 2.7, 0.13]} />
        <meshStandardMaterial color="#2f2a26" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.74, 0]}>
        <boxGeometry args={[0.34, 0.1, 0.34]} />
        <meshStandardMaterial color="#2f2a26" />
      </mesh>
      <mesh position={[0, 2.98, 0]}>
        <boxGeometry args={[0.32, 0.38, 0.32]} />
        <meshStandardMaterial
          color="#ffe1a8"
          emissive="#ffbf5e"
          emissiveIntensity={preset.lampEmissive * flicker}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, 3.22, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.32, 0.22, 4]} />
        <meshStandardMaterial color="#2f2a26" />
      </mesh>
      {withLight && preset.lampIntensity > 0 ? (
        <pointLight
          position={[0, 2.95, 0]}
          color="#ffc36b"
          intensity={preset.lampIntensity * 14 * flicker}
          distance={11}
          decay={2}
        />
      ) : null}
    </group>
  );
};

/* ---------------- KUYU ---------------- */
const Well: React.FC<{frame: number; env: EnvName; glow: number; ripple: number}> = ({frame, env, glow, ripple}) => {
  const preset = ENVS[env];
  const stone = preset.stone;
  const glowColor = '#9b6cff';
  const beamH = 0.4 + glow * 5.2;
  return (
    <group position={[0, 0, -1.8]}>
      {/* taş bilezik */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.15, 1.25, 0.85, 10]} />
        <meshStandardMaterial color={stone} roughness={1} flatShading />
      </mesh>
      {/* taşlar */}
      {[
        [-1.0, 0.45, 0.55],
        [1.0, 0.6, -0.5],
        [0.5, 0.5, 0.95],
        [-0.55, 0.62, -0.92],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[0.42, 0.26, 0.42]} />
          <meshStandardMaterial color={i % 2 ? '#8b8578' : '#7d776c'} roughness={1} />
        </mesh>
      ))}
      {/* kuyu ağzı / iç karanlık */}
      <mesh position={[0, 0.86, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.88, 12]} />
        <meshBasicMaterial color={glow > 0.02 ? '#3a2a8a' : '#0a0a14'} />
      </mesh>
      {/* direkler + çatı */}
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * 0.95, 1.6, 0]} castShadow>
          <boxGeometry args={[0.14, 1.55, 0.14]} />
          <meshStandardMaterial color="#6b4423" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 2.36, 0]} castShadow>
        <boxGeometry args={[2.3, 0.14, 0.16]} />
        <meshStandardMaterial color="#6b4423" roughness={1} />
      </mesh>
      <mesh position={[0, 2.8, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.6, 0.85, 4]} />
        <meshStandardMaterial color="#8b4a2b" roughness={0.9} flatShading />
      </mesh>
      {/* halat + kova */}
      <mesh position={[0, 1.95, 0]}>
        <boxGeometry args={[0.04, 0.72, 0.04]} />
        <meshStandardMaterial color="#c8b48a" />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <boxGeometry args={[0.3, 0.28, 0.3]} />
        <meshStandardMaterial color="#7a5a3a" roughness={0.9} />
      </mesh>

      {/* KUYU IŞIĞI (Sahne 6) */}
      {glow > 0.01 ? (
        <>
          <mesh position={[0, 0.9 + beamH / 2, 0]}>
            <cylinderGeometry args={[0.62, 0.78, beamH, 12, 1, true]} />
            <meshBasicMaterial
              color={glowColor}
              transparent
              opacity={Math.min(0.75, 0.15 + glow * 0.55)}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh position={[0, 0.95 + beamH, 0]}>
            <sphereGeometry args={[0.28 + glow * 0.35, 12, 10]} />
            <meshBasicMaterial color="#d9c8ff" transparent opacity={0.6 * glow} depthWrite={false} />
          </mesh>
          <pointLight position={[0, 1.2 + glow * 1.6, 0]} color={glowColor} intensity={glow * 55} distance={13} decay={2} />
        </>
      ) : null}
      {/* ses titreşimi halkaları */}
      {ripple > 0.01
        ? [0, 1, 2].map((i) => {
            const t = ((frame * 0.028 + i / 3) % 1 + 1) % 1;
            const r = 0.6 + t * 2.4;
            return (
              <mesh key={i} position={[0, 0.95 + t * 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[r, r + 0.08, 24]} />
                <meshBasicMaterial
                  color="#b79bff"
                  transparent
                  opacity={ripple * (1 - t) * 0.7}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

/* ---------------- ÇEŞME ---------------- */
const Fountain: React.FC<{frame: number; env: EnvName; water: number}> = ({frame, env, water}) => {
  const preset = ENVS[env];
  const stone = preset.stone;
  const surfaceY = 0.18 + 0.34 * Math.min(1, water);
  return (
    <group position={[-2.6, 0, -0.4]}>
      {/* havuz duvarı */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.15, 0.6, 8]} />
        <meshStandardMaterial color={stone} roughness={1} flatShading />
      </mesh>
      {/* iç karanlık (kuru) */}
      <mesh position={[0, 0.585, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.9, 12]} />
        <meshStandardMaterial color="#4a4640" roughness={1} />
      </mesh>
      {/* su yüzeyi */}
      {water > 0.02 ? (
        <>
          <mesh position={[0, surfaceY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.88, 16]} />
            <meshStandardMaterial
              color="#4fc3f7"
              emissive="#1a6f9e"
              emissiveIntensity={0.5}
              transparent
              opacity={0.88}
              roughness={0.15}
            />
          </mesh>
          {/* suyun yükselirken yaptığı kabarcık halkası */}
          {water > 0.05 && water < 0.98
            ? [0, 1, 2].map((i) => {
                const t = ((frame * 0.04 + i / 3) % 1 + 1) % 1;
                return (
                  <mesh key={i} position={[0, surfaceY + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.2 + t * 0.62, 0.26 + t * 0.62, 16]} />
                    <meshBasicMaterial color="#d5f2ff" transparent opacity={(1 - t) * 0.8} side={THREE.DoubleSide} />
                  </mesh>
                );
              })
            : null}
        </>
      ) : null}
      {/* orta sütun */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[0.3, 1.2, 0.3]} />
        <meshStandardMaterial color="#8c8578" roughness={1} />
      </mesh>
      {/* üst küçük havuz */}
      <mesh position={[0, 1.82, 0]} castShadow>
        <boxGeometry args={[0.95, 0.18, 0.95]} />
        <meshStandardMaterial color={stone} roughness={1} />
      </mesh>
      <mesh position={[0, 1.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.38, 8]} />
        <meshBasicMaterial color={water > 0.6 ? '#5ec8f2' : '#4a4640'} />
      </mesh>
      {/* akan su */}
      {water > 0.6
        ? [
            [0.46, 0],
            [-0.46, 0],
            [0, 0.46],
            [0, -0.46],
          ].map(([dx, dz], i) => (
            <mesh key={i} position={[dx, 1.2, dz]}>
              <boxGeometry args={[0.07, 1.25, 0.07]} />
              <meshStandardMaterial
                color="#9fe0ff"
                emissive="#4fbdf0"
                emissiveIntensity={0.6}
                transparent
                opacity={0.8 * Math.min(1, (water - 0.6) * 4)}
              />
            </mesh>
          ))
        : null}
      {/* sıçrayan damlalar */}
      {water > 0.8
        ? [0, 1, 2, 3].map((i) => {
            const t = ((frame * 0.05 + i / 4) % 1 + 1) % 1;
            const ang = (i / 4) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(ang) * (0.3 + t * 0.5), 0.55 + Math.sin(Math.PI * t) * 0.35, Math.sin(ang) * (0.3 + t * 0.5)]}>
                <boxGeometry args={[0.09, 0.09, 0.09]} />
                <meshBasicMaterial color="#c9eeff" transparent opacity={0.85 * (1 - t)} />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

/* ---------------- BULUT ---------------- */
const Cloud: React.FC<{x: number; y: number; z: number; s: number; color: string; frame: number}> = ({
  x,
  y,
  z,
  s,
  color,
  frame,
}) => {
  const drift = (((x + frame * 0.006 + 40) % 80) + 80) % 80 - 40;
  return (
    <group position={[drift, y, z]} scale={s}>
      <mesh>
        <boxGeometry args={[3.2, 0.9, 1.6]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
      <mesh position={[0.7, 0.55, 0]}>
        <boxGeometry args={[1.8, 0.8, 1.3]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
      <mesh position={[-0.9, 0.4, 0]}>
        <boxGeometry args={[1.5, 0.7, 1.2]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
    </group>
  );
};

/* ---------------- TEPE ---------------- */
const Hill: React.FC<{pos: [number, number]; rx: number; ry: number; color: string}> = ({pos, rx, ry, color}) => (
  <mesh position={[pos[0], -0.4, pos[1]]} scale={[rx, ry, rx * 0.65]}>
    <sphereGeometry args={[1, 10, 8]} />
    <meshStandardMaterial color={color} roughness={1} flatShading />
  </mesh>
);

/* ---------------- YILDIZLAR ---------------- */
const Stars: React.FC<{frame: number; opacity: number}> = ({frame, opacity}) => {
  const pts = useMemo(() => {
    const arr: [number, number, number, number][] = [];
    let seed = 1337;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < 70; i++) {
      const az = rnd() * Math.PI * 2;
      const el = 0.12 + rnd() * 1.1;
      const r = 46;
      arr.push([Math.cos(az) * Math.cos(el) * r, Math.sin(el) * r, -Math.abs(Math.sin(az) * Math.cos(el) * r) - 14, 0.14 + rnd() * 0.2]);
    }
    return arr;
  }, []);
  if (opacity <= 0) return null;
  return (
    <group>
      {pts.map(([x, y, z, s], i) => {
        const tw = 0.65 + 0.35 * Math.sin(frame * 0.07 + i * 1.7);
        return (
          <mesh key={i} position={[x, y, z]}>
            <boxGeometry args={[s * tw, s * tw, s * tw]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={opacity * tw} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------------- KÖY ---------------- */
export const Village: React.FC<Props> = ({
  env,
  frame,
  foreground = [],
  litLamps = [0, 1],
  water = 0,
  wellGlow = 0,
  ripple = 0,
  dim = 0,
}) => {
  const preset = ENVS[env];
  const night = env === 'night';
  const trunkColor = night ? '#3a2e28' : '#7a5230';
  const leafColor = night ? '#1f3d33' : env === 'sunset' ? '#5f8a3c' : '#4f9a3e';
  const leafDark = night ? '#18302a' : env === 'sunset' ? '#4a7330' : '#3d7d33';
  const fenceColor = night ? '#4a3f37' : '#a9793f';

  const houses: {
    pos: [number, number];
    rotY?: number;
    w?: number;
    h?: number;
    d?: number;
    wall: string;
    roof: string;
    door?: string;
  }[] = [
    {pos: [-6.6, -5.2], rotY: 0.35, w: 3.4, h: 2.7, d: 3.0, wall: '#e8d5b0', roof: '#c0392b'},
    {pos: [6.4, -5.6], rotY: -0.4, w: 3.2, h: 2.5, d: 2.8, wall: '#f2e2c4', roof: '#2e86c1'},
    {pos: [-7.4, 1.8], rotY: 1.35, w: 3.0, h: 2.4, d: 2.8, wall: '#d9e4c5', roof: '#d68910'},
    {pos: [7.2, 2.2], rotY: -1.5, w: 3.4, h: 2.8, d: 3.0, wall: '#ecd9c2', roof: '#7d3c98'},
    {pos: [0.2, -10.5], rotY: 0, w: 4.0, h: 3.0, d: 3.0, wall: '#e3d1b5', roof: '#a04000'},
    {pos: [4.9, -1.8], rotY: -Math.PI / 2, w: 3.0, h: 2.5, d: 2.6, wall: '#cfd4da', roof: '#34495e', door: '#1f2a36'},
  ];

  const trees: [number, number][] = [
    [-4.4, -3.9],
    [4.4, -4.4],
    [-5.6, 4.8],
    [5.8, 4.9],
    [-9.6, -1.4],
    [9.8, 0.2],
    [-3.6, -8.6],
    [3.6, -8.4],
    [-8.8, -7.6],
    [9.2, -8.0],
  ];

  const fences: [[number, number], [number, number]][] = [
    [[-1.9, 4.8], [-1.9, 8.8]],
    [[1.9, 4.8], [1.9, 8.8]],
    [[-9.0, 4.0], [-3.4, 4.0]],
    [[3.4, 4.2], [9.0, 4.2]],
    [[-4.6, -6.6], [-2.1, -6.6]],
    [[2.1, -6.6], [4.6, -6.6]],
  ];

  const lamps: [number, number][] = [
    [-2.9, 4.3],
    [2.9, 4.3],
    [-2.9, -3.9],
    [2.9, -3.9],
  ];

  const hills: {pos: [number, number]; rx: number; ry: number; far: boolean}[] = [
    {pos: [-22, -36], rx: 18, ry: 8, far: true},
    {pos: [16, -40], rx: 22, ry: 10, far: true},
    {pos: [0, -30], rx: 11, ry: 5.5, far: false},
    {pos: [-30, -22], rx: 13, ry: 6.5, far: false},
    {pos: [28, -24], rx: 15, ry: 7.5, far: false},
  ];

  const clouds: {x: number; y: number; z: number; s: number}[] = [
    {x: -14, y: 13, z: -30, s: 1.4},
    {x: 6, y: 16, z: -34, s: 1.8},
    {x: 20, y: 12, z: -28, s: 1.2},
    {x: -4, y: 18, z: -40, s: 2.0},
    {x: 30, y: 15, z: -36, s: 1.5},
  ];

  return (
    <group>
      {/* ZEMİN */}
      <mesh position={[0, 0, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color={preset.grass} roughness={1} />
      </mesh>
      {/* çim tonu farkları */}
      {[
        [-12, 6, 7],
        [11, 8, 6],
        [-11, -10, 6],
        [10, -12, 7],
      ].map(([x, z, r], i) => (
        <mesh key={i} position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[r, 10]} />
          <meshStandardMaterial color={preset.grassDark} roughness={1} />
        </mesh>
      ))}

      {/* TAŞ YOL */}
      <mesh position={[0, 0.02, 2]} receiveShadow>
        <boxGeometry args={[3.2, 0.06, 32]} />
        <meshStandardMaterial color={preset.path} roughness={1} />
      </mesh>
      <mesh position={[0, 0.025, 0]} receiveShadow>
        <boxGeometry args={[18, 0.06, 2.6]} />
        <meshStandardMaterial color={preset.path} roughness={1} />
      </mesh>
      {/* yol taşları */}
      {[-7, -5, -3, -1, 1, 3, 5, 7].map((z) => (
        <mesh key={z} position={[(z % 2) * 0.4 - 0.2, 0.055, z + 4]}>
          <boxGeometry args={[1.6, 0.03, 1.1]} />
          <meshStandardMaterial color={preset.plaza} roughness={1} />
        </mesh>
      ))}

      {/* KÖY MEYDANI */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[4.9, 4.9, 0.08, 20]} />
        <meshStandardMaterial color={preset.plaza} roughness={1} />
      </mesh>
      <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.6, 2.8, 20]} />
        <meshStandardMaterial color={preset.stone} roughness={1} />
      </mesh>

      {/* EVLER */}
      {houses.map((h, i) => (
        <House key={i} {...h} env={env} />
      ))}

      {/* AĞAÇLAR */}
      {trees.map((pos, i) => (
        <Tree key={i} pos={pos} scale={0.9 + ((i * 13) % 5) * 0.06} trunk={trunkColor} leaf={leafColor} leafDark={leafDark} />
      ))}

      {/* ÇİTLER */}
      {fences.map(([a, b], i) => (
        <Fence key={i} from={a} to={b} color={fenceColor} />
      ))}

      {/* FENERLER */}
      {lamps.map((pos, i) => (
        <Lamp key={i} pos={pos} env={env} frame={frame} withLight={litLamps.includes(i)} />
      ))}

      {/* KUYU + ÇEŞME */}
      <Well frame={frame} env={env} glow={wellGlow} ripple={ripple} />
      <Fountain frame={frame} env={env} water={water} />

      {/* TEPELER */}
      {hills.map((h, i) => (
        <Hill key={i} pos={h.pos} rx={h.rx} ry={h.ry} color={h.far ? preset.hillFar : preset.hill} />
      ))}

      {/* GÜNEŞ / AY */}
      {preset.moon.visible ? (
        <group position={preset.moon.pos}>
          <mesh>
            <sphereGeometry args={[preset.moon.size, 16, 12]} />
            <meshBasicMaterial color={preset.moon.color} />
          </mesh>
          <mesh>
            <sphereGeometry args={[preset.moon.size * 1.8, 16, 12]} />
            <meshBasicMaterial color={preset.moon.glow} transparent opacity={0.16} depthWrite={false} />
          </mesh>
        </group>
      ) : (
        <mesh position={[preset.sunPos[0] * 2.2, preset.sunPos[1] * 2.0, -46]}>
          <sphereGeometry args={[3.6, 16, 12]} />
          <meshBasicMaterial color={env === 'sunset' ? '#ffd07a' : '#fff6cf'} />
        </mesh>
      )}

      {/* YILDIZLAR */}
      <Stars frame={frame} opacity={preset.starOpacity} />

      {/* BULUTLAR */}
      {clouds.map((c, i) => (
        <Cloud key={i} {...c} color={preset.cloud} frame={frame} />
      ))}

      {/* YAKIN PLAN (derinlik) */}
      {foreground.map((f, i) => {
        const [fx, fz] = f.pos;
        const s = f.scale ?? 1;
        if (f.type === 'tree') {
          return (
            <group key={i} position={[fx, 0, fz]} scale={s} rotation={[0, f.rotY ?? 0, 0]}>
              <Tree pos={[0, 0]} trunk={trunkColor} leaf={leafColor} leafDark={leafDark} />
            </group>
          );
        }
        if (f.type === 'fence') {
          return <Fence key={i} from={[fx - 1.2 * s, fz]} to={[fx + 1.2 * s, fz]} color={fenceColor} />;
        }
        if (f.type === 'lamp') {
          return <Lamp key={i} pos={[fx, fz]} env={env} frame={frame} />;
        }
        if (f.type === 'bush') {
          return (
            <group key={i} position={[fx, 0, fz]} scale={s}>
              <mesh position={[0, 0.4, 0]} castShadow>
                <boxGeometry args={[1.1, 0.8, 0.9]} />
                <meshStandardMaterial color={leafColor} roughness={1} flatShading />
              </mesh>
              <mesh position={[0.5, 0.3, 0.2]}>
                <boxGeometry args={[0.7, 0.6, 0.7]} />
                <meshStandardMaterial color={leafDark} roughness={1} flatShading />
              </mesh>
            </group>
          );
        }
        // rock
        return (
          <mesh key={i} position={[fx, 0.35 * s, fz]} scale={s} castShadow>
            <boxGeometry args={[0.9, 0.7, 0.8]} />
            <meshStandardMaterial color={preset.stone} roughness={1} flatShading />
          </mesh>
        );
      })}

      {/* Sahne 5 gölge bölgesi karartması için küçük bir yardımcı ışık kapatıcı */}
      {dim > 0.01 ? (
        <mesh position={[2.2, 3, -4.8]}>
          <boxGeometry args={[6, 6, 3]} />
          <meshBasicMaterial color="#000000" transparent opacity={dim * 0.35} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};
