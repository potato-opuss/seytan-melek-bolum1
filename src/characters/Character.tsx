import React, {useMemo} from 'react';
import * as THREE from 'three';
import {EXPR, drawFace, lerpFace} from './expressions';
import {Icon} from './Icon';
import {clamp, easeInOutCubic, type ActorState} from '../lib/anim';

const FACE_SIZE = 256;
const PALE = new THREE.Color('#d6cec4');

function paleMix(hex: string, amt: number): string {
  if (amt <= 0.001) return hex;
  const c = new THREE.Color(hex).lerp(PALE, amt);
  return '#' + c.getHexString();
}

export const Character: React.FC<{state: ActorState; frame: number; index?: number}> = ({
  state,
  frame,
  index = 0,
}) => {
  const look = state.look;
  const pale = state.pale;
  const skinHex = paleMix(look.skin, pale);
  const shirtHex = paleMix(look.shirt, pale);
  const pantsHex = paleMix(look.pants, pale);
  const hairHex = paleMix(look.hair, pale);
  const shoesHex = paleMix(look.shoes ?? '#2b2b2b', pale);

  const skinMat = useMemo(() => new THREE.MeshStandardMaterial({color: skinHex, roughness: 0.95}), [skinHex]);
  const shirtMat = useMemo(() => new THREE.MeshStandardMaterial({color: shirtHex, roughness: 0.9}), [shirtHex]);
  const pantsMat = useMemo(() => new THREE.MeshStandardMaterial({color: pantsHex, roughness: 0.9}), [pantsHex]);
  const hairMat = useMemo(() => new THREE.MeshStandardMaterial({color: hairHex, roughness: 0.95}), [hairHex]);
  const shoeMat = useMemo(() => new THREE.MeshStandardMaterial({color: shoesHex, roughness: 0.9}), [shoesHex]);

  const haloDim = state.haloDim;
  const haloMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffe680',
        emissive: '#ffd23a',
        emissiveIntensity: 1.6 * (1 - haloDim * 0.95),
        roughness: 0.4,
        transparent: true,
        opacity: 0.95 * (1 - haloDim * 0.7),
      }),
    [haloDim],
  );
  const sackMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#c9a86b', roughness: 1}), []);
  const stemMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#3f8f45', roughness: 0.9}), []);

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
  const faceMat = useMemo(() => new THREE.MeshStandardMaterial({map: faceTex, roughness: 0.95}), [faceTex]);

  // ifade geçişi (exprT zaten eased)
  const params = lerpFace(EXPR[state.exprFrom], EXPR[state.expr], easeInOutCubic(state.exprT));

  // göz kırpma: 3.2–4.0 saniyede bir, 5 kare
  const period = 96 + ((index * 37) % 24);
  const phase = (frame + index * 23) % period;
  const blink = phase < 5 ? 1 - Math.sin((Math.PI * phase) / 5) : 1;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawFace(ctx, FACE_SIZE, params, Math.max(0.05, blink), 0, skinHex);
    faceTex.needsUpdate = true;
  }

  // yürüme döngüsü
  const stepRate = 0.28 + 0.24 * state.walkRate;
  const walkPhase = frame * stepRate + index * 1.7;
  const legSwing = Math.sin(walkPhase) * 0.62 * state.walk;
  const armSwing = Math.sin(walkPhase) * 0.5 * state.walk;
  const bob = Math.abs(Math.sin(walkPhase)) * 0.035 * state.walk;
  const sway = Math.sin(walkPhase * 0.5) * 0.07 * state.walk;

  // boşta nefes + ara sıra kafa çevirme
  const breath = Math.sin(frame * 0.075 + index * 1.9) * 0.02 * (1 - state.walk * 0.6);
  const seg = (frame + index * 97) % 240;
  const idleTurn =
    seg > 150 && seg < 200 ? Math.sin(((seg - 150) / 50) * Math.PI) * 0.22 * (index % 2 ? 1 : -1) : 0;
  const headYaw = state.headYaw + idleTurn;

  // zıplama squash & stretch (jumpAge: 0-4 crouch, 4-14 hava, 14-22 iniş)
  const ja = state.jumpAge;
  let sqY = 1;
  let sqXZ = 1;
  if (ja >= 0) {
    if (ja < 4) {
      const t = ja / 4;
      sqY = 1 - 0.14 * t;
      sqXZ = 1 + 0.09 * t;
    } else if (ja < 14) {
      sqY = 1.08;
      sqXZ = 0.95;
    } else if (ja < 22) {
      const t = (ja - 14) / 8;
      const s = t < 0.4 ? 0.86 + ((1.03 - 0.86) * t) / 0.4 : 1.03 - 0.03 * ((t - 0.4) / 0.6);
      sqY = s;
      sqXZ = 2 - s;
    }
  }

  // kollar
  const waveZ = (2.35 + Math.sin(frame * 0.42) * 0.32) * state.wave;
  const armRZ = 0.07 + waveZ + state.armsUp * 2.3;
  const armLZ = -0.07 - state.armsUp * 2.3;
  const armRX = armSwing - state.armsUp * 0.15 - state.wave * 0.1;
  const armLX = -armSwing - state.armsUp * 0.15;

  const headMats = useMemo(() => [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat], [skinMat, faceMat]);
  const scale = look.scale ?? 1;

  // toz küpleri (yalnızca yürürken, ayağın arkasında)
  const dust: {x: number; y: number; z: number; s: number; o: number}[] = [];
  if (state.walk > 0.25 && state.yOffset < 0.05) {
    for (let i = 0; i < 4; i++) {
      const p = ((walkPhase * 0.35 + i / 4) % 1 + 1) % 1;
      dust.push({
        x: (i % 2 ? 0.18 : -0.18) * (0.5 + p),
        y: 0.05 + p * 0.24,
        z: -0.22 - p * 0.75,
        s: (0.13 + p * 0.1) * (1 - p * 0.5),
        o: (1 - p) * 0.65 * state.walk,
      });
    }
  }

  return (
    <group
      position={[state.x, state.yOffset, state.z]}
      rotation={[0, state.rotY, 0]}
      scale={[scale * sqXZ, scale * sqY, scale * sqXZ]}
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

      {/* ÜST GÖVDE */}
      <group position={[0, breath, 0]} rotation={[0, 0, sway]}>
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
          {/* ÇİÇEK (sağ elde) */}
          {state.flower ? (
            <group position={[0, -0.72, 0.05]}>
              <mesh position={[0, -0.1, 0]} material={stemMat}>
                <boxGeometry args={[0.06, 0.26, 0.06]} />
              </mesh>
              <mesh position={[0, 0.06, 0]}>
                <boxGeometry args={[0.2, 0.2, 0.2]} />
                <meshStandardMaterial color={state.flower} emissive={state.flower} emissiveIntensity={0.35} roughness={0.6} />
              </mesh>
            </group>
          ) : null}
        </group>

        {/* KAFA */}
        <group position={[0, 1.36, 0]} rotation={[state.headPitch, headYaw, 0]}>
          <mesh position={[0, 0.29, 0]} material={headMats} castShadow>
            <boxGeometry args={[0.58, 0.58, 0.58]} />
          </mesh>
          <mesh position={[0, 0.61, -0.02]} material={hairMat} castShadow>
            <boxGeometry args={[0.62, 0.13, 0.63]} />
          </mesh>
          <mesh position={[0, 0.4, -0.3]} material={hairMat}>
            <boxGeometry args={[0.62, 0.42, 0.08]} />
          </mesh>
          {look.female ? (
            <mesh position={[0, 0.36, -0.38]} material={hairMat}>
              <boxGeometry args={[0.34, 0.34, 0.2]} />
            </mesh>
          ) : null}
          {look.hood ? (
            <>
              <mesh position={[0, 0.56, -0.07]} material={shirtMat} castShadow>
                <boxGeometry args={[0.68, 0.28, 0.68]} />
              </mesh>
              <mesh position={[0, 0.38, -0.31]} material={shirtMat}>
                <boxGeometry args={[0.68, 0.5, 0.18]} />
              </mesh>
              <mesh position={[-0.3, 0.24, 0.02]} material={shirtMat}>
                <boxGeometry args={[0.1, 0.62, 0.64]} />
              </mesh>
              <mesh position={[0.3, 0.24, 0.02]} material={shirtMat}>
                <boxGeometry args={[0.1, 0.62, 0.64]} />
              </mesh>
            </>
          ) : null}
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

      {/* İKON */}
      {state.icon ? (
        <Icon kind={state.icon} age={state.iconAge} x={state.iconX} y={state.iconY} />
      ) : null}

      {/* TOZ */}
      {dust.map((d, i) => (
        <mesh key={`dust-${i}`} position={[d.x, d.y, d.z]} scale={[d.s, d.s, d.s]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color="#d8c7a4" transparent opacity={d.o} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

export {clamp};
