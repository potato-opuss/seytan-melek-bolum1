# Şeytan mı Melek mi? — Bölüm 1

Roblox tarzı blok (kutu) karakterlerle 3D köy hikayesi. Remotion + TypeScript + Three.js (@remotion/three, @react-three/fiber).
Dikey 1080x1920, 30 fps. Toplam süre seslendirmenin süresine bağlıdır (`src/timing.json`).

## Yapı

- `src/scenes.json` — her sahnenin metni, ortamı (day/sunset/night), başlıkları
- `src/timing.json` — edge-tts ile üretilen mp3 süreleri, kare sayıları, VTT'den çıkan kelime zamanları
- `public/audio/sahneN.mp3` + `sahneN.vtt` — seslendirme ve altyazı (repoda hazır, render internetsiz çalışır)
- `public/fonts/` — Noto Sans Regular / Bold / Black (Türkçe karakterler)
- `src/world/` — 3D köy: evler, taş yol, çitler, ağaçlar, kuyu, çeşme, fenerler, tepeler, bulutlar, ay/yıldızlar, ışık presetleri
- `src/characters/` — blok karakter (kutu gövde/kafa/kol/bacak), canvas yüz dokusu, 8 ifade + 7 karelik geçiş, göz kırpma, konuşma ağzı
- `src/scenes/scene1..6.ts` — sahne sahneleri: aksiyonlar kelime zamanlarına bağlı (sebepsiz hareket yok)
- `src/components/` — Stage (ThreeCanvas + ışıklar + kamera), Subtitle (kelime vurgulu altyazı), Title
- `scripts/generate-audio.mjs` — edge-tts ile ses üretir, ffprobe süresi ölçer, timing.json yazar
- `scripts/render-scene.mjs` — tek sahne render yardımcısı
- `.github/workflows/render.yml` — GitHub Actions: preview / scene / full render, GL fallback (swangle → swiftshader → angle)

## Komutlar

```bash
npm install
npm run audio          # sesleri + timing.json üretir (edge-tts, ffprobe gerekir)
npm run typecheck      # TypeScript kontrolü
npm run studio         # Remotion Studio
npm run render:preview # ilk 90 kare (Main kompozisyonunun ilk 3 saniyesi)
npm run render:full    # tüm video
npm run render:scene -- 3   # tek sahne (sahne no, opsiyonel gl)
```

## Render modları (GitHub Actions)

- Push (main) → otomatik **preview** render
- Elle: Actions → Render → Run workflow → `mode` (preview / scene / full), `scene`, `gl`
- Çıktı hem artifact hem GitHub Release olarak yüklenir

## Altyazı ve zamanlama

VTT süreleri kelimelere bölünür; `src/scenes/sceneN.ts` içindeki `F('kelime')` çağrıları aksiyonları
(sallama, yürüme, ifade değişimi, patlama vb.) doğrudan anlatımdaki kelimenin zamanına bağlar.
