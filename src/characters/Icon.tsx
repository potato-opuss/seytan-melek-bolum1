import React, {useMemo} from 'react';
import * as THREE from 'three';
import {backOut, clamp, type IconKind} from '../lib/anim';

const SIZE = 256;

function drawGlyph(kind: '!' | '?' | 'shh'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = SIZE;
  c.height = SIZE;
  const ctx = c.getContext('2d')!;
  if (kind === 'shh') {
    // parmak işareti (sus): ten rengi parmak + koyu kontur
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 22;
    ctx.fillStyle = '#f0c9a0';
    const x = 88;
    const y = 30;
    const w = 80;
    const h = 196;
    const r = 36;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // tırnak
    ctx.fillStyle = '#fbe3cc';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 44, 24, 30, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.font = '900 230px NotoSans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 28;
    ctx.strokeStyle = '#141414';
    ctx.strokeText(kind, 128, 138);
    ctx.fillStyle = kind === '!' ? '#ffd23a' : '#7ad8ff';
    ctx.fillText(kind, 128, 138);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const cache: Partial<Record<'!' | '?' | 'shh', THREE.CanvasTexture>> = {};
const glyph = (k: '!' | '?' | 'shh') => {
  if (!cache[k]) cache[k] = drawGlyph(k);
  return cache[k]!;
};

/** Karakterin başının üstünde beliren blok ikon: ! ? spark cloud shh */
export const Icon: React.FC<{kind: IconKind; age: number; x?: number; y?: number}> = ({
  kind,
  age,
  x = 0,
  y = 2.55,
}) => {
  const spriteMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: kind === '!' || kind === '?' || kind === 'shh' ? glyph(kind) : undefined,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        fog: false,
      }),
    [kind],
  );
  if (age < 0) return null;
  const u = clamp(age / 8, 0, 1);
  const pop = backOut(u);
  const bob = Math.sin(age * 0.16) * 0.05;
  const baseY = y + bob;

  if (kind === '!' || kind === '?' || kind === 'shh') {
    const s = (kind === 'shh' ? 0.72 : 1.0) * pop;
    return (
      <group position={[x, baseY, 0]} scale={[s, s, s]}>
        <sprite material={spriteMat} scale={[1, 1, 1]} renderOrder={10} />
      </group>
    );
  }

  if (kind === 'spark') {
    const cols = ['#fff3a8', '#ffd23a', '#ffffff', '#ffe680', '#ffd23a'];
    return (
      <group position={[x, baseY - 0.25, 0]}>
        {cols.map((c, i) => {
          const a = age * 0.22 + (i / cols.length) * Math.PI * 2;
          const r = 0.62 * pop;
          const sz = (0.17 + (i % 2) * 0.06) * pop;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * r, Math.sin(age * 0.3 + i) * 0.16, Math.sin(a) * r * 0.4]}
              rotation={[age * 0.15 + i, age * 0.2, 0]}
              scale={[sz, sz, sz]}
            >
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={1.4} roughness={0.4} />
            </mesh>
          );
        })}
        <mesh position={[0, 0, 0]} scale={[pop * 0.3, pop * 0.3, pop * 0.3]} rotation={[age * 0.2, age * 0.25, 0]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#fffbe0" emissive="#ffe27a" emissiveIntensity={2} />
        </mesh>
      </group>
    );
  }

  // cloud — küçük gri-mavi bulut bloğu
  const parts: [number, number, number, number, number, number][] = [
    [0, 0, 0, 0.78, 0.3, 0.34],
    [-0.3, 0.14, 0.02, 0.42, 0.3, 0.32],
    [0.3, 0.1, -0.02, 0.46, 0.26, 0.3],
    [0.02, 0.24, 0, 0.5, 0.26, 0.3],
  ];
  return (
    <group position={[x, baseY - 0.15 + age * 0.002, 0]} scale={[pop, pop, pop]}>
      {parts.map((p, i) => (
        <mesh key={i} position={[p[0], p[1], p[2]]}>
          <boxGeometry args={[p[3], p[4], p[5]]} />
          <meshStandardMaterial color="#aab4c8" roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
};
