import './lib/fonts';
import React from 'react';
import {Composition} from 'remotion';
import {MainVideo, PreviewVideo, SceneVideo} from './Main';
import {FPS, HEIGHT, PREVIEW_FRAMES, SCENES, TOTAL_FRAMES, WIDTH, getScene} from './lib/timeline';

export const Root: React.FC = () => (
  <>
    <Composition
      id="Main"
      component={MainVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="Preview"
      component={PreviewVideo}
      durationInFrames={PREVIEW_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="Scene"
      component={SceneVideo}
      durationInFrames={SCENES[0].dur}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{sceneId: 1}}
      calculateMetadata={({props}) => ({
        durationInFrames: getScene(Number(props.sceneId) || 1).dur,
      })}
    />
  </>
);
