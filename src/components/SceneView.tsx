import React from 'react';
import {AbsoluteFill} from 'remotion';
import {shotAt} from '../lib/timeline';
import {Stage} from './Stage';
import {BlackCard, FlashOverlay, SubtitleLayer, TitleOverlay} from './Overlays';

export const TimelineView: React.FC<{absFrame: number}> = ({absFrame}) => {
  const {scene, shot, f, sf} = shotAt(absFrame);
  const card = scene.id === 8 && sf >= 60;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {!card ? <Stage shot={shot} f={f} /> : null}
      {!card ? <SubtitleLayer shot={shot} f={f} /> : null}
      {scene.id === 1 ? <TitleOverlay sf={sf} /> : null}
      {scene.id === 7 ? <FlashOverlay sf={sf} /> : null}
      {card ? <BlackCard sf={sf} /> : null}
    </AbsoluteFill>
  );
};
