import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {ENVS} from '../world/env';
import {Diorama} from '../world/Diorama';
import {Character} from '../characters/Character';
import {ShotFx} from './ShotFx';
import {camAt, occludedProps, HEIGHT, WIDTH, type Shot} from '../lib/timeline';
import {clamp, computeActor, smoothstep} from '../lib/anim';
import {norm} from '../lib/geom';

type Cam = ReturnType<typeof camAt>;

const CameraRig: React.FC<{cam: Cam}> = ({cam}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
    c.fov = cam.fov;
    c.aspect = WIDTH / HEIGHT;
    c.near = 0.1;
    c.far = 300;
    c.lookAt(cam.lookAt[0], cam.lookAt[1], cam.lookAt[2]);
    c.updateProjectionMatrix();
  });
  return null;
};

export const Stage: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const env = ENVS[shot.env];
  const cam = camAt(shot, f);
  const hidden = occludedProps(shot, f);
  const fx = shot.fx;
  const prog = clamp(f / Math.max(1, shot.dur - 1), 0, 1);
  const grow = smoothstep(clamp(prog / 0.75, 0, 1));
  const tfx = {pale: (fx?.pale ?? 0) * grow, haloDim: (fx?.haloDim ?? 0) * grow};
  const actors = shot.tracks.map((tr, i) => ({
    st: computeActor(tr, f, cam.pos[0], cam.pos[2], tfx),
    i,
  }));

  return (
    <ThreeCanvas
      width={WIDTH}
      height={HEIGHT}
      shadows
      camera={{fov: 35, near: 0.1, far: 300, position: [0, 1.5, 5]}}
      gl={{antialias: true, preserveDrawingBuffer: true}}
    >
      <color attach="background" args={[env.bg]} />
      <fog attach="fog" args={[env.fog, env.fogNear, env.fogFar]} />
      <CameraRig cam={cam} />

      <ambientLight intensity={env.ambientIntensity} color={env.ambientColor} />
      <hemisphereLight args={[env.hemiSky, env.hemiGround, env.hemiIntensity]} />
      <directionalLight
        castShadow
        color={env.sunColor}
        intensity={env.sunIntensity}
        position={env.sunPos}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={1}
        shadow-camera-far={80}
        shadow-bias={-0.0006}
      />
      <directionalLight
        color="#cfe0ff"
        intensity={env.fillIntensity}
        position={[cam.pos[0] * 0.35, 6, Math.max(8, cam.pos[2]) + 4]}
      />

      <Diorama name={shot.diorama} env={env} hidden={hidden} fountain={fx?.fountain} />
      <ShotFx shot={shot} f={f} />

      {actors.map(({st, i}) => (
        <Character key={`${st.id}-${i}`} state={st} frame={f} index={i} />
      ))}

      {/* Rim ışıkları: karakterin arkasından, kamera yönüne göre */}
      {actors.map(({st, i}) => {
        if (st.hidden || !st.rim) return null;
        const dir = norm([st.x - cam.pos[0], 0, st.z - cam.pos[2]]);
        return (
          <pointLight
            key={`rim-${i}`}
            position={[
              st.x + dir[0] * 1.05 + 0.25,
              st.yOffset + 1.55 * st.scale + 0.55,
              st.z + dir[2] * 1.05,
            ]}
            color={st.rim.color}
            intensity={st.rim.intensity}
            distance={5}
            decay={1.4}
          />
        );
      })}
    </ThreeCanvas>
  );
};
