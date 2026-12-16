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
  fillIntensity: number;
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
  rim: {color: string; intensity: number};
};

export const ENVS: Record<EnvName, EnvPreset> = {
  // Gündüz: parlak, nötr sıcak ışık, net gölgeler
  day: {
    bg: '#8ecdf5',
    fog: '#b9e0f5',
    fogNear: 26,
    fogFar: 80,
    ambientColor: '#ffffff',
    ambientIntensity: 0.62,
    hemiSky: '#cfe9ff',
    hemiGround: '#5c7a3a',
    hemiIntensity: 0.55,
    fillIntensity: 0.34,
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
    rim: {color: '#ffffff', intensity: 2.4},
  },
  // Gün batımı: sıcak turuncu güneş, morumsu gölgeler, alçak açı
  sunset: {
    bg: '#f08a4b',
    fog: '#f2a066',
    fogNear: 24,
    fogFar: 76,
    ambientColor: '#ffd2b0',
    ambientIntensity: 0.74,
    hemiSky: '#ffb27a',
    hemiGround: '#4a3040',
    hemiIntensity: 0.52,
    fillIntensity: 0.56,
    sunColor: '#ff8a3c',
    sunIntensity: 2.1,
    sunPos: [-12, 6.5, -16],
    grass: '#7a9642',
    grassDark: '#5e7a33',
    path: '#c08a63',
    plaza: '#a67c63',
    stone: '#9b7663',
    hill: '#6e7a45',
    hillFar: '#c98b75',
    cloud: '#ffd9b8',
    lampIntensity: 10,
    lampEmissive: 0.9,
    starOpacity: 0,
    moon: {visible: false, pos: [-18, 24, -38], color: '#ffffff', size: 2.6, glow: '#fff6d8'},
    shadows: true,
    rim: {color: '#ffb27a', intensity: 3.2},
  },
  // Gece: soğuk mavi ay ışığı + sıcak fenerler, ortam yüksek (siyah silüet yok)
  night: {
    bg: '#12224c',
    fog: '#12224c',
    fogNear: 16,
    fogFar: 64,
    ambientColor: '#5a6cb0',
    ambientIntensity: 0.62,
    hemiSky: '#41569e',
    hemiGround: '#18203c',
    hemiIntensity: 0.55,
    fillIntensity: 0.68,
    sunColor: '#a9c0ff',
    sunIntensity: 1.25,
    sunPos: [-10, 20, -8],
    grass: '#33544a',
    grassDark: '#28453c',
    path: '#666284',
    plaza: '#5f5a78',
    stone: '#5c5a78',
    hill: '#24345c',
    hillFar: '#1a2648',
    cloud: '#2e3c6e',
    lampIntensity: 26,
    lampEmissive: 2.6,
    starOpacity: 0.95,
    moon: {visible: true, pos: [-14, 20, -36], color: '#f2f4ff', size: 2.4, glow: '#9fb4ff'},
    shadows: true,
    rim: {color: '#9bbcff', intensity: 5.5},
  },
};
