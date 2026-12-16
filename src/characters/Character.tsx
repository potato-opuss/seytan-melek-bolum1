import React, {useMemo} from 'react';
import * as THREE from 'three';
import {EXPR, drawFace, easeInOut, lerpFace} from './expressions';
import type {ActorState} from '../lib/anim';

const FACE_SIZE = 256;

export const Character: React.FC<{state: ActorState; frame: number; index?: number}> = ({
  state,
  frame,
  index = 0,
}) => {
  const look = state.look;
  const skinMat = useMemo(
    () => new THREE.MeshStandardMaterial({color: look.skin, roughness: 0.95}),
    [look.skin],
  );
  const shirtMat = useMemo(
    () => new THREE.MeshStandardMaterial({color: look.shirt, roughness: 0.9}),
    [look.shirt],
  );
  const pantsMat = useMemo(
    () => new THREE.MeshStandardMaterial({color: look.pants, roughness: 0.9}),
    [look.pants],
  );
  const hairMat = useMemo(
    () => new THREE.MeshStandardMaterial({color: look.hair, roughness: 0.95}),
    [look.hair],
  );
  const shoeMat = useMemo(
    () => new THREE.MeshStandardMaterial({color: look.shoes ?? '#2b2b2b', roughness: 0.9}),
    [look.shoes],
  );
  const haloMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffe680',
        emissive: '#ffd23a',
        emissiveIntensity: 1.6,
        roughness: 0.4,
        transparent: true,
        opacity: 0.95,
      }),
    [],
  );
  const sackMat = useMemo(
    () => new THREE.MeshStandardMaterial({color: '#c9a86b', roughness: 1}),
    [],
  );

  const canvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = FACE_SIZE;
    c.height = FACE_SIZE;
    return c;
  }, []);
  const faceTex = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearFilter;
    return t;
  }, [canvas]);
  const faceMat = useMemo(
    () => new THREE.MeshStandardMaterial({map: faceTex, roughness: 0.95}),
    [faceTex],
  );

  // --- ifade: 7 karelik yumuşak geçiş (değerlendirme anim.ts'te) ---
  const params = lerpFace(EXPR[state.exprFrom], EXPR[state.expr], easeInOut(state.exprT));

  // --- göz kırpma: 3.2 - 4.0 saniyede bir, ~5 kare ---
  const period = 96 + ((index * 37) % 24);
  const phase = (frame + index * 23) % period;
  const blink = phase < 5 ? 1 - Math.sin((Math.PI * phase) / 5) : 1;

  // --- konuşma ağzı salınımı ---
  const talkOsc = state.talk * (0.55 + 0.45 * Math.abs(Math.sin(frame * 0.6 + index * 1.3)));

  // canvas'ı bu kare için çiz
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawFace(ctx, FACE_SIZE, params, Math.max(0.05, blink), talkOsc, look.skin);
    faceTex.needsUpdate = true;
  }

  // --- boştaki karakter sadece hafif nefes alır (gövde ~1-2 px) ---
  const breath = Math.sin(frame * 0.075 + index * 1.9) * 0.02;

  // --- yürüme döngüsü (yalnızca walk > 0 iken) ---
  const stepRate = 0.3 + 0.26 * state.walkRate;
  const walkPhase = frame * stepRate + index * 1.7;
  const legSwing = Math.sin(walkPhase) * 0.62 * state.walk;
  const armSwing = Math.sin(walkPhase) * 0.5 * state.walk;
  const bob = Math.abs(Math.sin(walkPhase)) * 0.035 * state.walk;

  // --- el sallama (sağ kol) ---
  const waveZ = (2.35 + Math.sin(frame * 0.42) * 0.32) * state.wave;
  const armRZ = 0.07 + waveZ + state.armsUp * 2.3;
  const armLZ = -0.07 - state.armsUp * 2.3;
  const armRX = armSwing - state.armsUp * 0.15 - state.wave * 0.1;
  const armLX = -armSwing - state.armsUp * 0.15;

  const headMats = useMemo(
    () => [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat],
    [skinMat, faceMat],
  );

  const scale = look.scale ?? 1;

  return (
    <group
      position={[state.x, state.yOffset, state.z]}
      rotation={[0, state.rotY, 0]}
      scale={scale}
      visible={!state.hidden}
    >
      {/* BACAKLAR */}
      <group position={[-0.17, 0.62 + bob, 0]} rotation={[legSwing, 0, 0]}>
        <mesh position={[0, -0.31, 0]} material={pantsMat} castShadow>
          <boxGeometry args={[0.25, 0.62, 0.28]} />
        </mesh>
        <mesh position={[0, -0.58, 0.05]} material={shoeMat} castShadow>
          <boxGeometry args={[0.27, 0.14, 0.36]} />
        </mesh>
      </group>
      <group position={[0.17, 0.62 + bob, 0]} rotation={[-legSwing, 0, 0]}>
        <mesh position={[0, -0.31, 0]} material={pantsMat} castShadow>
          <boxGeometry args={[0.25, 0.62, 0.28]} />
        </mesh>
        <mesh position={[0, -0.58, 0.05]} material={shoeMat} castShadow>
          <boxGeometry args={[0.27, 0.14, 0.36]} />
        </mesh>
      </group>

      {/* ÜST GÖVDE (nefes ile hafif yukarı-aşağı) */}
      <group position={[0, breath, 0]}>
        {/* GÖVDE */}
        <mesh position={[0, 0.99, 0]} material={shirtMat} castShadow>
          <boxGeometry args={[0.64, 0.74, 0.36]} />
        </mesh>

        {/* KOLLAR */}
        <group position={[-0.44, 1.29, 0]} rotation={[armLX, 0, armLZ]}>
          <mesh position={[0, -0.3, 0]} material={shirtMat} castShadow>
            <boxGeometry args={[0.22, 0.62, 0.25]} />
          </mesh>
          <mesh position={[0, -0.63, 0]} material={skinMat}>
            <boxGeometry args={[0.2, 0.16, 0.22]} />
          </mesh>
        </group>
        <group position={[0.44, 1.29, 0]} rotation={[armRX, 0, armRZ]}>
          <mesh position={[0, -0.3, 0]} material={shirtMat} castShadow>
            <boxGeometry args={[0.22, 0.62, 0.25]} />
          </mesh>
          <mesh position={[0, -0.63, 0]} material={skinMat}>
            <boxGeometry args={[0.2, 0.16, 0.22]} />
          </mesh>
        </group>

        {/* KAFA */}
        <group position={[0, 1.36, 0]} rotation={[state.headPitch, state.headYaw, 0]}>
          <mesh position={[0, 0.29, 0]} material={headMats} castShadow>
            <boxGeometry args={[0.58, 0.58, 0.58]} />
          </mesh>
          {/* saç üstü */}
          <mesh position={[0, 0.61, -0.02]} material={hairMat} castShadow>
            <boxGeometry args={[0.62, 0.13, 0.63]} />
          </mesh>
          {/* saç arkası */}
          <mesh position={[0, 0.4, -0.3]} material={hairMat}>
            <boxGeometry args={[0.62, 0.42, 0.08]} />
          </mesh>
          {look.female ? (
            <mesh position={[0, 0.36, -0.38]} material={hairMat}>
              <boxGeometry args={[0.34, 0.34, 0.2]} />
            </mesh>
          ) : null}
          {/* kapüşon */}
          {look.hood ? (
            <>
              <mesh position={[0, 0.56, -0.07]} material={pantsMat} castShadow>
                <boxGeometry args={[0.68, 0.28, 0.68]} />
              </mesh>
              <mesh position={[0, 0.38, -0.31]} material={pantsMat}>
                <boxGeometry args={[0.68, 0.5, 0.18]} />
              </mesh>
              <mesh position={[-0.3, 0.24, 0.02]} material={pantsMat}>
                <boxGeometry args={[0.1, 0.62, 0.64]} />
              </mesh>
              <mesh position={[0.3, 0.24, 0.02]} material={pantsMat}>
                <boxGeometry args={[0.1, 0.62, 0.64]} />
              </mesh>
            </>
          ) : null}
          {/* MELEK HALKASI */}
          {look.halo ? (
            <mesh
              position={[0, 0.82 + Math.sin(frame * 0.09) * 0.025, 0]}
              rotation={[Math.PI / 2, 0, frame * 0.03]}
              material={haloMat}
            >
              <torusGeometry args={[0.27, 0.045, 8, 24]} />
            </mesh>
          ) : null}
        </group>

        {/* ÇUVAL */}
        {state.sack ? (
          <group position={[0, 1.18, -0.5]} rotation={[0.16, 0, 0]}>
            <mesh material={sackMat} castShadow>
              <boxGeometry args={[0.82, 0.86, 0.46]} />
            </mesh>
            <mesh position={[0, 0.5, 0]} material={sackMat}>
              <boxGeometry args={[0.3, 0.2, 0.26]} />
            </mesh>
            <mesh position={[0, 0.58, 0]} material={sackMat}>
              <boxGeometry args={[0.46, 0.1, 0.34]} />
            </mesh>
          </group>
        ) : null}
      </group>
    </group>
  );
};
