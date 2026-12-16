import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {ScenePlayer} from './components/ScenePlayer';
import {SCENES} from './lib/timing';

export const Main: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      {SCENES.map((s) => (
        <Sequence key={s.id} from={s.startFrame} durationInFrames={s.frames} name={`Sahne ${s.id} — ${s.name}`}>
          <ScenePlayer sceneId={s.id} />
          <Audio src={staticFile(s.mp3)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
