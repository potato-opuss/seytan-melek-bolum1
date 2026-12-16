export type ExprName =
  | 'neutral'
  | 'smile'
  | 'shocked'
  | 'scared'
  | 'sad'
  | 'angry'
  | 'sly'
  | 'serious';

export type FaceParams = {
  eyeOpen: number; // 0..1.4
  brow: number; // -1 kızgın (iç uç aşağı) .. +1 üzgün/endişeli (iç uç yukarı)
  browY: number; // -0.2..0.3 kaş yüksekliği
  smile: number; // -1 üzgün ağız .. +1 gülümseme
  mouth: number; // 0..1 açık ağız
  cheek: number; // 0..1 yanak kızarması
  pupil: number; // göz bebeği kayması -1..1
};

export const EXPR: Record<ExprName, FaceParams> = {
  neutral: {eyeOpen: 0.92, brow: 0, browY: 0, smile: 0.05, mouth: 0, cheek: 0, pupil: 0},
  smile: {eyeOpen: 0.78, brow: 0.1, browY: 0.04, smile: 0.95, mouth: 0.1, cheek: 0.55, pupil: 0},
  shocked: {eyeOpen: 1.35, brow: 0, browY: 0.26, smile: -0.05, mouth: 0.85, cheek: 0, pupil: 0},
  scared: {eyeOpen: 1.28, brow: 0.85, browY: 0.16, smile: -0.8, mouth: 0.62, cheek: 0, pupil: -0.25},
  sad: {eyeOpen: 0.8, brow: 0.9, browY: 0.0, smile: -0.88, mouth: 0.0, cheek: 0, pupil: -0.15},
  angry: {eyeOpen: 0.9, brow: -1, browY: 0.08, smile: -0.45, mouth: 0.14, cheek: 0, pupil: 0},
  sly: {eyeOpen: 0.56, brow: 0.18, browY: 0.08, smile: 0.8, mouth: 0.0, cheek: 0, pupil: 0.3},
  serious: {eyeOpen: 0.88, brow: -0.35, browY: 0.0, smile: -0.14, mouth: 0.0, cheek: 0, pupil: 0},
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function lerpFace(a: FaceParams, b: FaceParams, t: number): FaceParams {
  return {
    eyeOpen: lerp(a.eyeOpen, b.eyeOpen, t),
    brow: lerp(a.brow, b.brow, t),
    browY: lerp(a.browY, b.browY, t),
    smile: lerp(a.smile, b.smile, t),
    mouth: lerp(a.mouth, b.mouth, t),
    cheek: lerp(a.cheek, b.cheek, t),
    pupil: lerp(a.pupil, b.pupil, t),
  };
}

export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Kafa küpünün ön yüzüne canvas ile yüz çizer. */
export function drawFace(
  ctx: CanvasRenderingContext2D,
  S: number,
  p: FaceParams,
  blink: number,
  talk: number,
  skin: string,
) {
  ctx.clearRect(0, 0, S, S);
  // ten rengi zemin + hafif gölge
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, S, S);
  const grd = ctx.createLinearGradient(0, 0, 0, S);
  grd.addColorStop(0, 'rgba(255,255,255,0.06)');
  grd.addColorStop(1, 'rgba(0,0,0,0.10)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, S, S);

  const cx = S / 2;
  const eyeY = S * 0.44;
  const eyeDX = S * 0.2;
  const eyeRX = S * 0.105;
  const eyeRY = S * 0.125 * p.eyeOpen * blink;

  // yanak
  if (p.cheek > 0.01) {
    ctx.fillStyle = `rgba(255,90,90,${0.35 * p.cheek})`;
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + sx * S * 0.3, eyeY + S * 0.17, S * 0.085, S * 0.055, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // gözler
  for (const sx of [-1, 1]) {
    const ex = cx + sx * eyeDX;
    if (eyeRY < S * 0.02) {
      // kapalı göz (kırpma)
      ctx.strokeStyle = '#1c1c1c';
      ctx.lineWidth = S * 0.03;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - eyeRX, eyeY);
      ctx.lineTo(ex + eyeRX, eyeY);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeRX, eyeRY, 0, 0, Math.PI * 2);
      ctx.fill();
      // göz bebeği
      const pr = Math.min(eyeRX * 0.5, S * 0.05);
      ctx.fillStyle = '#161616';
      ctx.beginPath();
      ctx.ellipse(
        ex + p.pupil * eyeRX * 0.35,
        eyeY + S * 0.01,
        pr,
        Math.min(pr, eyeRY * 0.85),
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      // göz kapağı çizgisi
      ctx.strokeStyle = '#2a2a2a';
      ctx.lineWidth = S * 0.018;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeRX, eyeRY, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    // kaş
    const by = eyeY - S * 0.2 - p.browY * S * 0.16;
    const inner = ex - sx * eyeRX * 1.05;
    const outer = ex + sx * eyeRX * 1.05;
    const tilt = p.brow * S * 0.075;
    ctx.strokeStyle = '#20201e';
    ctx.lineWidth = S * 0.045;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(inner, by + tilt);
    ctx.lineTo(outer, by - tilt * 0.5);
    ctx.stroke();
  }

  // ağız
  const my = S * 0.71;
  const mw = S * 0.2;
  const open = Math.min(1, p.mouth + talk * 0.85);
  if (open > 0.05) {
    // açık ağız (konuşma / şaşkınlık)
    ctx.fillStyle = '#3a1414';
    ctx.beginPath();
    ctx.ellipse(cx, my + S * 0.015, mw * (0.75 + p.smile * 0.1), S * 0.07 + S * 0.1 * open, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e26a6a';
    ctx.beginPath();
    ctx.ellipse(cx, my + S * 0.03 + S * 0.05 * open, mw * 0.4, S * 0.03 * open, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#2a1a1a';
    ctx.lineWidth = S * 0.035;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - mw, my);
    ctx.quadraticCurveTo(cx, my + p.smile * S * 0.16, cx + mw, my);
    ctx.stroke();
  }
}
