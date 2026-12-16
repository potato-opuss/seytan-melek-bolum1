import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {Character} from '../characters/Character';
import {ActorState} from '../lib/anim';
import {ENVS, EnvName} from '../world/env';
import {ForegroundItem, Village} from '../world/Village';

export type CameraView = {
  pos: [number, number, number];
  target: [number, number, number];
  fov?: number;
};

const CameraRig: React.FC<{view: CameraView}> = ({view}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(view.pos[0], view.pos[1], view.pos[2]);
  if (view.fov && camera.isPerspectiveCamera) {
    if (camera.fov !== view.fov) {
      camera.fov = view.fov;
      camera.updateProjectionMatrix();
    }
  }
  camera.lookAt(view.target[0], view.target[1], view.target[2]);
  camera.updateMatrixWorld();
  useLayoutEffect(() => {
    camera.updateMatrixWorld();
  }, [camera, view]);
  return null;
};

export type StageProps = {
  width: number;
  height: number;
  env: EnvName;
  frame: number;
  actors: ActorState[];
  camera: CameraView;
  foreground?: ForegroundItem[];
  litLamps?: number[];
  water?: number;
  wellGlow?: number;
  ripple?: number;
  dim?: number;
};

export const Stage: React.FC<StageProps> = ({
  width,
  height,
  env,
  frame,
  actors,
  camera,
  foreground,
  litLamps,
  water = 0,
  wellGlow = 0,
  ripple = 0,
  dim = 0,
}) => {
  const p = ENVS[env];
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows={p.shadows}
      camera={{fov: camera.fov ?? 45, near: 0.1, far: 160, position: camera.pos}}
      gl={{antialias: true, powerPreference: 'high-performance'}}
      style={{position: 'absolute', inset: 0}}
    >
      <color attach="background" args={[p.bg]} />
      <fog attach="fog" args={[p.fog, p.fogNear, p.fogFar]} />
      <CameraRig view={camera} />

      {/* IŞIKLAR (gündüz / gün batımı / gece ayrı ayar) */}
      <ambientLight color={p.ambientColor} intensity={p.ambientIntensity} />
      <hemisphereLight args={[p.hemiSky, p.hemiGround, p.hemiIntensity]} />
      <directionalLight
        position={p.sunPos}
        color={p.sunColor}
        intensity={p.sunIntensity}
        castShadow={p.shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={70}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0008}
      />
      {/* gece ekstra hafif dolgu (karakterler görünsün) */}
      {env === 'night' ? <directionalLight position={[0, 9, 10]} intensity={0.35} color="#8a9be0" /> : null}
      {env === 'sunset' ? <directionalLight position={[0, 6, 14]} intensity={0.35} color="#ffd0a8" /> : null}

      <Village
        env={env}
        frame={frame}
        foreground={foreground}
        litLamps={litLamps}
        water={water}
        wellGlow={wellGlow}
        ripple={ripple}
        dim={dim}
      />

      {actors.map((a, i) => (
        <Character key={a.look.id} state={a} frame={frame} index={i} />
      ))}
    </ThreeCanvas>
  );
};
