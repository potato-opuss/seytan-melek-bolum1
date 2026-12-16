import React from 'react';
import {AbsoluteFill} from 'remotion';
import {backOut, clamp} from '../lib/anim';
import {subWindow, wordsOf, type Shot} from '../lib/timeline';

const stroke = (r: number) => {
  const dirs: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [-0.7, -0.7],
    [0.7, -0.7],
    [-0.7, 0.7],
    [0.7, 0.7],
    [-0.4, 0],
    [0.4, 0],
    [0, -0.4],
    [0, 0.4],
  ];
  return dirs.map(([x, y]) => `${(x * r).toFixed(1)}px ${(y * r).toFixed(1)}px 0 #0d0d0d`).join(', ');
};

/** Altyazı: sarı kalın blok, siyah kontur, 0.15 sn pop-in, anahtar kelime beyaz+büyük+hafif sarsıntı. */
export const SubtitleLayer: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  const w = subWindow(shot);
  if (!shot.sub || !w || f < w.start || f >= w.end) return null;
  const age = f - w.start;
  const popT = clamp(age / 4.5, 0, 1);
  const scale = 0.55 + 0.45 * backOut(popT);
  const text = shot.sub.text;
  const plain = text.replace(/\*/g, '');
  const totalChars = wordsOf(text).join(' ').length;
  const base = Math.min(92, Math.max(52, Math.floor(960 / (totalChars * 0.56))));
  const isBoom = plain.trim() === 'BOOM!';
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  const jitter = Math.sin(f * 2.3) * (isBoom ? 6 : 2.4);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: '62%',
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${scale})`,
          transformOrigin: 'center top',
        }}
      >
        <div
          style={{
            fontFamily: 'NotoSans',
            fontWeight: 900,
            fontSize: base,
            lineHeight: 1.05,
            textAlign: 'center',
            padding: '0 34px',
            color: '#ffd83a',
            textShadow: `${stroke(base * 0.085)}, 0 12px 20px rgba(0,0,0,0.55)`,
            whiteSpace: 'pre-wrap',
          }}
        >
          {parts.map((p, i) =>
            p.startsWith('*') && p.endsWith('*') ? (
              <span
                key={i}
                style={{
                  color: '#ffffff',
                  fontSize: isBoom ? base * 1.75 : base * 1.12,
                  display: 'inline-block',
                  transform: `translate(${jitter.toFixed(1)}px, ${(Math.sin(f * 3.1) * jitter * 0.5).toFixed(1)}px) rotate(${(Math.sin(f * 2.7) * (isBoom ? 2.2 : 1.3)).toFixed(2)}deg)`,
                }}
              >
                {p.slice(1, -1)}
              </span>
            ) : (
              <span key={i}>{p}</span>
            ),
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Sahne 1 başlığı — sadece ilk 75 kare. */
export const TitleOverlay: React.FC<{sf: number}> = ({sf}) => {
  if (sf >= 75) return null;
  const t = clamp(sf / 8, 0, 1);
  const s = 0.72 + 0.28 * backOut(t);
  const out = sf > 69 ? 1 - (sf - 69) / 6 : 1;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: 132,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: clamp(out, 0, 1),
          transform: `scale(${s}) rotate(-2deg)`,
        }}
      >
        <div
          style={{
            fontFamily: 'NotoSans',
            fontWeight: 900,
            fontSize: 94,
            lineHeight: 1.05,
            color: '#fff7d6',
            textShadow: `${stroke(8)}, 0 14px 24px rgba(0,0,0,0.6)`,
          }}
        >
          KİM GERÇEKTEN
        </div>
        <div
          style={{
            fontFamily: 'NotoSans',
            fontWeight: 900,
            fontSize: 118,
            lineHeight: 1.05,
            color: '#ffd83a',
            textShadow: `${stroke(9)}, 0 14px 24px rgba(0,0,0,0.6)`,
          }}
        >
          ŞEYTAN?
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Sahne 7 beyaz flaş: 7A sonunda yükselir, 7B başında söner. (sf = sahne içi kare) */
export const FlashOverlay: React.FC<{sf: number}> = ({sf}) => {
  let o = 0;
  if (sf >= 18 && sf < 30) o = (sf - 18) / 12;
  else if (sf >= 30 && sf < 35) o = 1;
  else if (sf >= 35 && sf < 44) o = 1 - (sf - 35) / 9;
  if (o <= 0) return null;
  return <AbsoluteFill style={{backgroundColor: '#f4f8ff', opacity: Math.min(1, o)}} />;
};

/** Sahne 8 kapanış kartı (son 30 kare = ≤1 sn). */
export const BlackCard: React.FC<{sf: number}> = ({sf}) => {
  if (sf < 60) return null;
  const age = sf - 60;
  const t = clamp(age / 7, 0, 1);
  const s = 0.8 + 0.2 * backOut(t);
  return (
    <AbsoluteFill style={{backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{textAlign: 'center', transform: `scale(${s})`}}>
        <div
          style={{
            fontFamily: 'NotoSans',
            fontWeight: 700,
            fontSize: 64,
            color: '#ffd83a',
            letterSpacing: 8,
          }}
        >
          BÖLÜM 2
        </div>
        <div
          style={{
            fontFamily: 'NotoSans',
            fontWeight: 900,
            fontSize: 104,
            color: '#ffffff',
            marginTop: 20,
            lineHeight: 1.1,
          }}
        >
          Kuyuda
          <br />
          ne vardı?
        </div>
      </div>
    </AbsoluteFill>
  );
};
