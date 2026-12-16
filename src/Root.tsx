import React from 'react';
import {Composition, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Main} from './Main';
import {ScenePlayer} from './components/ScenePlayer';
import {FPS, getScene, HEIGHT, SCENES, TOTAL_FRAMES, WIDTH} from './lib/timing';

// Türkçe karakterler için Noto Sans (tüm ağırlıklar yerel dosyadan, internetsiz)
loadFont({family: 'Noto Sans', url: staticFile('fonts/NotoSans-Regular.ttf'), weight: '400'});
loadFont({family: 'Noto Sans', url: staticFile('fonts/NotoSans-Bold.ttf'), weight: '700'});
loadFont({family: 'Noto Sans', url: staticFile('fonts/NotoSans-Black.ttf'), weight: '900'});

type SceneProps = {sceneId: number};

const SceneComp: React.FC<SceneProps> = ({sceneId}) => <ScenePlayer sceneId={sceneId} />;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* full: tüm hikaye */}
      <Composition
        id="Main"
        component={Main}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      {/* preview: ilk 90 kare (3 saniye) */}
      <Composition
        id="Preview"
        component={Main}
        durationInFrames={90}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      {/* scene: tek sahne (--props='{"sceneId":3}') */}
      <Composition
        id="Scene"
        component={SceneComp}
        durationInFrames={getScene(1).frames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{sceneId: 1}}
        calculateMetadata={({props}) => {
          const id = Number(props.sceneId);
          if (!SCENES.some((s) => s.id === id)) throw new Error(`Geçersiz sceneId: ${id}`);
          return {durationInFrames: getScene(id).frames};
        }}
      />
    </>
  );
};
