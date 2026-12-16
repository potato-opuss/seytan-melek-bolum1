# TASK — seytan-melek-bolum1

GOAL: Remotion + Three.js ile Roblox tarzı blok 3D köy hikayesi (1080x1920, 30fps, Türkçe seslendirme + kelime vurgulu altyazı), 6 sahne, GitHub Actions ile preview/scene/full render.

## Durum
- [x] Ortam: node düzeltildi (libc++ güncellendi), ffmpeg + edge-tts kuruldu
- [x] Proje iskeleti (package.json, tsconfig, remotion.config.ts, Noto Sans fontları)
- [x] src/scenes.json (6 sahne metni)
- [x] edge-tts ile 6 mp3 + vtt üretildi, src/timing.json yazıldı (toplam 2854 kare = 95.13 sn)
- [x] Animasyon motoru (src/lib/anim.ts), ifade sistemi (src/characters), köy dünyası (src/world), altyazı/başlık
- [x] 6 sahnenin tamamı yazıldı, tsc --noEmit temiz
- [x] GitHub workflow (preview/scene/full + GL fallback + artifact + release)
- [ ] gh repo create seytan-melek-bolum1 --public --push
- [ ] Sahne 1 preview render doğrulama (Actions)
- [ ] Full render

## Kararlar
- Sahne süresi = mp3 + 0.3 sn (30fps), kelime zamanları VTT'den (cümle cue'ları kelimelere eşit bölünür)
- İfade değişimi 7 kare, göz kırpma 96-120 kare aralık, boştaki karakter sadece nefes alır
- Sadece Sahne 6 BOOM anında ani kamera zoom + beyaz flaş + siyah ekran "BÖLÜM 2 YAKINDA"
- GL: swangle → swiftshader → angle fallback + siyah kare kontrolü (YAVG < 8)

## NOW:
Repo oluşturup push etmek ve ilk preview render'ı Actions'ta izlemek.
