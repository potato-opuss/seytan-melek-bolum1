export type EnvName = 'day' | 'sunset' | 'night';

export type EnvPreset = {
  bg: string;
  fog: string;
  fogNear: number;
  fogFar: number;
  ambientColor: string;
  ambientIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  sunColor: string;
  sunIntensity: number;
  sunPos: [number, number, number];
  grass: string;
  grassDark: string;
  path: string;
  plaza: string;
  stone: string;
  hill: string;
  hillFar: string;
  cloud: string;
  lampIntensity: number;
  lampEmissive: number;
  starOpacity: number;
  moon: {visible: boolean; pos: [number, number, number]; color: string; size: number; glow: string};
  shadows: boolean;
  shadowColor: string;
};

export const ENVS: Record<EnvName, EnvPreset> = {
  // Gündüz: parlak, nötr sıcak ışık, net gölgeler
  day: {
    bg: '#8ecdf5',
    fog: '#b9e0f5',
    fogNear: 22,
    fogFar: 70,
    ambientColor: '#ffffff',
    ambientIntensity: 0.62,
    hemiSky: '#cfe9ff',
    hemiGround: '#5c7a3a',
    hemiIntensity: 0.55,
    sunColor: '#fff3d6',
    sunIntensity: 2.0,
    sunPos: [8, 16, 10],
    grass: '#6fae45',
    grassDark: '#5b8f39',
    path: '#b9a78c',
    plaza: '#a99c8a',
    stone: '#9a938a',
    hill: '#5f9a4e',
    hillFar: '#86b6c9',
    cloud: '#ffffff',
    lampIntensity: 0,
    lampEmissive: 0.15,
    starOpacity: 0,
    moon: {visible: false, pos: [-18, 24, -38], color: '#ffffff', size: 2.6, glow: '#fff6d8'},
    shadows: true,
    shadowColor: '#000000',
  },
  // Gün batımı: sıcak turuncu güneş, morumsu gölgeler, alçak açı
  sunset: {
    bg: '#f08a4b',
    fog: '#f2a066',
    fogNear: 20,
    fogFar: 66,
    ambientColor: '#ffd2b0',
    ambientIntensity: 0.5,
    hemiSky: '#ffb27a',
    hemiGround: '#4a3040',
    hemiIntensity: 0.45,
    sunColor: '#ff8a3c',
    sunIntensity: 2.2,
    sunPos: [-12, 6.5, -16],
    grass: '#7a9642',
    grassDark: '#5e7a33',
    path: '#c08a63',
    plaza: '#a67c63',
    stone: '#9b7663',
    hill: '#6e7a45',
    hillFar: '#c98b75',
    cloud: '#ffd9b8',
    lampIntensity: 0.6,
    lampEmissive: 0.9,
    starOpacity: 0,
    moon: {visible: false, pos: [-18, 24, -38], color: '#ffffff', size: 2.6, glow: '#fff6d8'},
    shadows: true,
    shadowColor: '#000000',
  },
  // Gece: koyu mavi ay ışığı, sıcak fener ışıkları, yıldızlar
  night: {
    bg: '#0a1230',
    fog: '#0b1434',
    fogNear: 16,
    fogFar: 58,
    ambientColor: '#3a4a8a',
    ambientIntensity: 0.32,
    hemiSky: '#2a3a7a',
    hemiGround: '#0c1020',
    hemiIntensity: 0.3,
    sunColor: '#9ab4ff',
    sunIntensity: 0.75,
    sunPos: [-10, 20, -8],
    grass: '#2c4a3a',
    grassDark: '#223a2e',
    path: '#5a5670',
    plaza: '#56506a',
    stone: '#4c4a60',
    hill: '#1c2a48',
    hillFar: '#141d38',
    cloud: '#2a3560',
    lampIntensity: 3.2,
    lampEmissive: 2.4,
    starOpacity: 0.95,
    moon: {visible: true, pos: [-14, 20, -36], color: '#f2f4ff', size: 2.4, glow: '#9fb4ff'},
    shadows: true,
    shadowColor: '#000000',
  },
};
