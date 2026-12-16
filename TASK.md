# TASK — seytan-melek-bolum1

GOAL: "Şeytan mı Melek mi? — Bölüm 1" — Remotion + Three.js ile Roblox tarzı blok 3D köy hikayesi. 1080x1920, 30fps, 1290 kare (43 sn), 8 sahne / 23 plan, SES YOK (müzik TikTok'ta eklenecek).

## Durum
- [x] Eski sesli v1 kodu silindi (public/audio, generate-audio.mjs, timing.json, scenes.json, eski sahneler/bileşenler)
- [x] Sistemler: src/lib/anim.ts (hareket/ifade/zıplama/ikon), geom.ts (projeksiyon + segment-AABB), timeline.ts (8 sahne, 23 plan, kamera, altyazı, engel gizleme)
- [x] 3 diorama verisi (square / road / well) — prop'lar sadece karakter arkasında (z <= -4), kuyu açık alanda
- [x] scripts/check.mts — altyazı başı = aktör girişi + 6 kare, max 6 kelime, kafa altyazı bölgesinin (y<0.60) üstünde, kadraj/plan boyutu/engel/çakışma kontrolü — GEÇTİ
- [x] 3D: Character (Demir #2b3340, yürüme salınımı+toz, squash/stretch, çiçek, halter, pale/haloDim), Icon (spark/cloud/!/?/shh), Diorama (ev/ağaç/çit/fener/çeşme/kuyu + gök/tepeler/ay/güneş/yıldız), ShotFx (ışık sütunu, zemin küpleri, patlama, duman, çeşme fışkırması, çuval parıltısı, gölgeler), Stage (kamera rig, gece fill+rim ışıkları, engel gizleme)
- [x] Overlays: altyazı (sarı+siyah kontur, 0.15 sn pop, keyword beyaz+büyük+sarsıntı, BOOM dev), başlık (Sahne 1 ilk 75 kare), beyaz flaş (Sahne 7), siyah kart (Sahne 8 son 30 kare)
- [x] Root: Main (1290), Preview (90), Scene (sceneId prop, hesaplanan süre)
- [x] typecheck temiz + webpack bundle başarılı
- [ ] Commit + push → Actions preview render (ilk 90 kare), kareleri indirip gözle doğrula
- [ ] Tüm sahneleri tek tek scene render ile doğrula
- [ ] Full render

## Kararlar
- Altyazı zamanlaması elle kare yazılmaz: `afterActor` aktörünün `enterAt` değeri + 6 kare (oturma payı), `subWindow()` hesaplar
- Kamera: her plan {from, to, lookAt(actor/point), fov}; lookAt çoğunlukla ana karakter; easeInOutCubic; tek yönlü; Sahne 7B: zoomFrames=14 easeOutCubic + shake (sadece orada)
- Engel: her karede kamera→her aktör kafası segmenti occluder AABB'lere karşı test edilir, giren prop render'da hiç çizilmez (check aynı fonksiyonu kullanır)
- Gece: ambient 0.62 + hemi 0.55 + ay 1.25 + fill 0.6 + fener 26 + rim 5.5 → siyah silüet yok
- Yakın çekimde kafa ekran yüksekliğinin ~%30-45'i, orta planda gövde %30-76, geniş plan %12-40 (check sınırları)
- İkonlar 3D (sprite/cube), altyazı-başlık-flaş-kart HTML katmanda
- Preview = 90 kare; workflow push → preview, workflow_dispatch → preview/scene/full

## NOW:
Commit + push edip Sahne 1 preview render'ını Actions'ta izlemek, ilk kareleri görsel doğrulamak.
