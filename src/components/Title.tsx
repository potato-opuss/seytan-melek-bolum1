import React from 'react';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const backOut = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** Sahne 1 üst başlığı: kelimeler sırayla parlAYARAK çıkar. */
export const TopTitle: React.FC<{text: string; frame: number; start?: number; step?: number}> = ({
  text,
  frame,
  start = 14,
  step = 11,
}) => {
  const words = text.split(' ');
  const fontSize = 96;
  return (
    <div
      style={{
        position: 'absolute',
        top: 120,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 20,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: fontSize * 0.26,
          rowGap: 10,
          maxWidth: 940,
          padding: '0 20px',
        }}
      >
        {words.map((w, i) => {
          const t = clamp((frame - start - i * step) / 9, 0, 1);
          if (t <= 0) return null;
          const scale = 0.35 + 0.65 * backOut(t);
          const glow = 0.65 + 0.35 * Math.sin(frame * 0.16 + i * 1.3);
          const isLast = i === words.length - 1;
          return (
            <span
              key={i}
              style={{
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 900,
                fontSize,
                lineHeight: 1.05,
                color: isLast ? '#ff5a3c' : '#fff6d8',
                WebkitTextStroke: '12px #1a0a0a',
                paintOrder: 'stroke fill',
                textShadow: `0 0 ${16 + 16 * glow}px rgba(255,196,60,${0.85 * t}), 0 0 ${
                  36 + 22 * glow
                }px rgba(255,120,20,${0.65 * t}), 0 8px 0 #000`,
                transform: `scale(${scale}) rotate(${isLast ? -3 : -1.5}deg)`,
                display: 'inline-block',
                opacity: Math.min(1, t * 2),
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Sahne 6 son ekran: siyah zemin üzerinde "BÖLÜM 2 YAKINDA" */
export const EndTitle: React.FC<{text: string; progress: number}> = ({text, progress}) => {
  const t = clamp(progress, 0, 1);
  const scale = 0.7 + 0.3 * backOut(t);
  const glow = 0.6 + 0.4 * Math.sin(progress * 9);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 30,
      }}
    >
      <div
        style={{
          fontFamily: '"Noto Sans", sans-serif',
          fontWeight: 900,
          fontSize: 118,
          lineHeight: 1.05,
          textAlign: 'center',
          color: '#fff3c4',
          WebkitTextStroke: '10px #000000',
          paintOrder: 'stroke fill',
          textShadow: `0 0 ${20 + 24 * glow}px rgba(255,170,40,0.95), 0 0 ${55 + 30 * glow}px rgba(255,90,20,0.6)`,
          transform: `scale(${scale})`,
          opacity: t,
          padding: '0 30px',
        }}
      >
        {text}
      </div>
    </div>
  );
};
