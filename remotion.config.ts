import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');

// GL ayarı: swangle → swiftshader → angle (workflow fallback ile dener)
const gl = process.env.REMOTION_GL ?? 'swangle';
Config.setChromiumOpenGlRenderer(gl as 'swangle' | 'swiftshader' | 'angle');

// Düşük concurrency (yazılım WebGL için güvenli)
Config.setConcurrency(Number(process.env.REMOTION_CONCURRENCY ?? 2));
