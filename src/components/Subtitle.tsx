import React, {useMemo} from 'react';
import {Word} from '../lib/timing';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function normWord(s: string) {
  return s.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]/gu, '');
}

export function buildChunks(words: Word[]): Word[][] {
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = cur[cur.length - 1];
    if (prev && w.start - prev.end > 0.45 && cur.length > 0) {
      chunks.push(cur);
      cur = [];
    }
    cur.push(w);
    const endsSentence = /[.!?:]["')\]]?$/.test(w.w) || /…$/.test(w.w);
    const next = words[i + 1];
    const nextGap = next ? next.start - w.end : 0;
    const lengthFull = cur.length >= 3;
    const lengthMax = cur.length >= 4;
    if (lengthMax || (lengthFull && (endsSentence || nextGap > 0.25)) || (lengthFull && normWord(w.w).length > 6) || (cur.length === 3 && endsSentence)) {
      chunks.push(cur);
      cur = [];
      continue;
    }
  }
  if (cur.length) chunks.push(cur);
  return chunks;
}

const YELLOW = [255, 212, 20];
const WHITE = [255, 255, 255];
const mix = (a: number[], b: number[], t: number) =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(
    a[2] + (b[2] - a[2]) * t,
  )})`;

export const Subtitle: React.FC<{words: Word[]; frame: number; fps?: number}> = ({words, frame, fps = 30}) => {
  const chunks = useMemo(() => buildChunks(words), [words]);
  const t = frame / fps;

  // aktif parça: başlangıcı geçmiş en son parça (bir sonraki parça başlayana kadar görünür)
  let chunkIdx = -1;
  for (let i = 0; i < chunks.length; i++) {
    if (t >= chunks[i][0].start - 0.02) chunkIdx = i;
  }
  if (chunkIdx < 0) return null;
  const chunk = chunks[chunkIdx];
  const chunkEnd = chunks[chunkIdx + 1] ? chunks[chunkIdx + 1][0].start - 0.02 : Infinity;
  if (t > chunkEnd) return null;
  // parça son kelimesinden sonra uzun boşluk varsa biraz sonra söndür
  const lastEnd = chunk[chunk.length - 1].end;
  if (t > lastEnd + 0.35 && chunks[chunkIdx + 1]) return null;

  let activeIdx = -1;
  for (let i = 0; i < chunk.length; i++) {
    if (t >= chunk[i].start) activeIdx = i;
  }

  const totalChars = chunk.reduce((s, w) => s + w.w.length + 1, 0);
  const fontSize = clamp(Math.round(1120 / (totalChars * 0.6)), 44, 78);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 1250,
        height: 260,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 20,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'baseline',
          columnGap: fontSize * 0.28,
          rowGap: fontSize * 0.15,
          maxWidth: 1040,
          padding: '0 30px',
        }}
      >
        {chunk.map((w, i) => {
          const active = i === activeIdx;
          const pop = active ? easeOut(clamp((t - w.start) / 0.14, 0, 1)) : 0;
          const scale = active ? 1 + 0.22 * pop : 1;
          const color = active ? mix(YELLOW, WHITE, pop) : mix(YELLOW, YELLOW, 0);
          return (
            <span
              key={i}
              style={{
                fontFamily: '"Noto Sans", sans-serif',
                fontWeight: 900,
                fontSize,
                lineHeight: 1.12,
                color,
                WebkitTextStroke: `${Math.round(fontSize * 0.16)}px #000000`,
                paintOrder: 'stroke fill',
                textShadow: `0 ${Math.round(fontSize * 0.08)}px 0 rgba(0,0,0,0.65)`,
                transform: `scale(${scale}) translateY(${active ? -pop * fontSize * 0.06 : 0}px)`,
                display: 'inline-block',
                whiteSpace: 'nowrap',
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
