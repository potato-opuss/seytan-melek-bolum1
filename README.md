# Şeytan mı Melek mi? — Bölüm 1

Roblox tarzı blok (kutu) karakterlerle 3D köy hikayesi. Remotion + TypeScript + Three.js (@remotion/three, @react-three/fiber).
Dikey 1080x1920, 30 fps, **1320 kare (44 sn)**, 8 sahne / 23 plan, **ses yok** (videoya müzik ayrı eklenir).

## Yapı

- `src/lib/timeline.ts` — tek doğruluk kaynağı: 8 sahne, 23 plan (kamera from/to/lookAt/fov, aktör track'leri, altyazı, efektler), `camAt`, `computeActor`, `occludedProps`, `subWindow`
- `src/lib/anim.ts` — hareket/ifade/zıplama/ikon matematiği (render ve check aynı fonksiyonu kullanır)
- `src/lib/geom.ts` — projeksiyon + segment-AABB (kadraj ve engel testi)
- `src/lib/fonts.ts` — Noto Sans (Regular/Bold/Black) yükleme
- `src/world/dioramas.ts` — 3 dioramanın prop verisi (square / road / well); engel AABB'leri buradan
- `src/world/Diorama.tsx` — zemin, tepeler, ay/güneş, bulut, yıldız + prop mesh'leri (ev, ağaç, çit, fener, çeşme, kuyu)
- `src/world/env.ts` — day / sunset / night ışık presetleri
- `src/characters/Character.tsx` — blok karakter: canvas yüz (8 ifade, 7 kare geçiş), göz kırpma, yürüme + toz, zıplama squash/stretch, çiçek, çuval, halka (sönümlenebilir), soluklaşma
- `src/characters/Icon.tsx` — `! ? spark cloud shh` ikonları (pop animasyonlu)
- `src/characters/expressions.ts` — yüz çizimi ve ifade parametreleri
- `src/scenes/looks.ts` — Ali / Demir / köylü görünümleri
- `src/components/Stage.tsx` — ThreeCanvas, ışıklar, kamera rig, rim ışıkları, engel gizleme
- `src/components/ShotFx.tsx` — kuyu ışık sütunu, zemin küpleri, patlama, duman, çeşme, çuval parıltısı, gölgeler
- `src/components/Overlays.tsx` — altyazı (sarı blok + anahtar kelime vurgusu), başlık, flaş, kapanış kartı
- `src/components/SceneView.tsx` — kare → sahne/plan çözümü, katmanların birleşimi
- `src/Main.tsx`, `src/Root.tsx` — `Main` 1320 kare, `Preview` 90 kare, `Scene` (prop `sceneId`, süre otomatik)
- `scripts/check.mts` — `npm run check`: altyazı zamanlaması + kadraj + plan boyutu + engel + çakışma doğrulaması
- `scripts/render-scene.mjs` — tek sahne render yardımcısı
- `.github/workflows/render.yml` — Actions: preview / scene / full, GL fallback (swangle → swiftshader → angle) + siyah kare kontrolü, artifact + Release
- `public/fonts/` — Noto Sans Regular / Bold / Black

## Komutlar

```bash
npm install
npm run check          # altyazı/kadraj/engel doğrulaması (render öncesi zorunlu)
npm run typecheck      # TypeScript kontrolü
npm run studio         # Remotion Studio
npm run render:preview # ilk 90 kare
npm run render:full    # tüm video
npm run render:scene -- 3   # tek sahne (sahne no, opsiyonel gl)
```

## Altyazı kuralı

- Her plan en fazla 1 altyazı bloğu; metin max 6 kelime.
- Başlangıç = `afterActor` aktörünün sahneye girdiği kare (`enterAt`) + 6 kare (oturma payı). Elle kare numarası yazılmaz.
- Anahtar kelimeler metinde `*MELEK*`, `*ŞEYTAN*`, `*BOOM*` ile işaretlenir; beyaz + büyük + hafif sarsıntı olur.
- Altyazı ekran yüksekliğinin %62'sinden başlar; `npm run check` her altyazıda ilgili karakterin kafasının %60'ın üstünde ve engelsiz olduğunu doğrular.

## Render modları (GitHub Actions)

- Push (main) → otomatik **preview** render
- Elle: Actions → Render → Run workflow → `mode` (preview / scene / full), `scene` (1-8), `gl`
- Çıktı hem artifact hem GitHub Release olarak yüklenir
