import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Stage} from './Stage';
import {Subtitle} from './Subtitle';
import {EndTitle, TopTitle} from './Title';
import {evaluateActor} from '../lib/anim';
import {getScene, HEIGHT, WIDTH} from '../lib/timing';
import {buildScene} from '../scenes';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const ScenePlayer: React.FC<{sceneId: number}> = ({sceneId}) => {
  const frame = useCurrentFrame();
  const timing = getScene(sceneId);
  const spec = useMemo(() => buildScene(sceneId), [sceneId]);
  const actors = useMemo(() => spec.actors.map((a) => evaluateActor(a, frame)), [spec, frame]);
  const camera = spec.camera(frame, timing.frames);
  const flash = spec.flash ? spec.flash(frame) : 0;
  const blackout = spec.blackout ? spec.blackout(frame) : 0;
  const endProgress =
    spec.endTitleText !== undefined && spec.endTitleStart !== undefined
      ? clamp01((frame - spec.endTitleStart) / 22)
      : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Stage
        width={WIDTH}
        height={HEIGHT}
        env={spec.env}
        frame={frame}
        actors={actors}
        camera={camera}
        foreground={spec.foreground}
        litLamps={spec.litLamps}
        water={spec.water ? spec.water(frame) : 0}
        wellGlow={spec.wellGlow ? spec.wellGlow(frame) : 0}
        ripple={spec.ripple ? spec.ripple(frame) : 0}
        dim={spec.dim ? spec.dim(frame) : 0}
      />

      {/* beyaz patlama efekti (Sahne 6) */}
      {flash > 0.001 ? (
        <AbsoluteFill style={{backgroundColor: '#ffffff', opacity: flash, zIndex: 25}} />
      ) : null}
      {/* siyah ekran (Sahne 6 sonu) */}
      {blackout > 0.001 ? (
        <AbsoluteFill style={{backgroundColor: '#000000', opacity: blackout, zIndex: 26}} />
      ) : null}
      {/* son ekran yazısı */}
      {spec.endTitleText && endProgress > 0 ? (
        <EndTitle text={spec.endTitleText} progress={endProgress} />
      ) : null}
      {/* Sahne 1 üst başlığı */}
      {spec.topTitle ? <TopTitle text={spec.topTitle} frame={frame} /> : null}
      {/* Altyazı */}
      <Subtitle words={timing.words} frame={frame} />
    </AbsoluteFill>
  );
};
