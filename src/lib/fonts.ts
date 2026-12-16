import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

const load = (file: string, weight: string) =>
  loadFont({family: 'NotoSans', url: staticFile(`fonts/${file}`), weight});

load('NotoSans-Regular.ttf', '400');
load('NotoSans-Bold.ttf', '700');
load('NotoSans-Black.ttf', '900');
