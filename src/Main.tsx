import React from 'react';
import {useCurrentFrame} from 'remotion';
import {TimelineView} from './components/SceneView';
import {getScene} from './lib/timeline';

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  return <TimelineView absFrame={frame} />;
};

export const PreviewVideo: React.FC = () => {
  const frame = useCurrentFrame();
  return <TimelineView absFrame={frame} />;
};

export const SceneVideo: React.FC<{sceneId: number}> = ({sceneId}) => {
  const frame = useCurrentFrame();
  const sc = getScene(Number(sceneId) || 1);
  return <TimelineView absFrame={sc.start + frame} />;
};
