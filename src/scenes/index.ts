import {SceneSpec} from './types';
import {buildScene1} from './scene1';
import {buildScene2} from './scene2';
import {buildScene3} from './scene3';
import {buildScene4} from './scene4';
import {buildScene5} from './scene5';
import {buildScene6} from './scene6';

const BUILDERS: Record<number, () => SceneSpec> = {
  1: buildScene1,
  2: buildScene2,
  3: buildScene3,
  4: buildScene4,
  5: buildScene5,
  6: buildScene6,
};

export function buildScene(id: number): SceneSpec {
  const b = BUILDERS[id];
  if (!b) throw new Error(`Bilinmeyen sahne: ${id}`);
  return b();
}

export {SceneSpec};
