import type {CharacterLook} from '../lib/anim.ts';

export const ALI: CharacterLook = {
  id: 'ali',
  shirt: '#f8f2e2',
  pants: '#eae2cf',
  skin: '#f0c9a0',
  hair: '#3a2a1a',
  shoes: '#cbb994',
  halo: true,
};

// Demir: çelik mavisi-gri, yüzü açık, saf siyah yok
export const DEMIR: CharacterLook = {
  id: 'demir',
  shirt: '#52637a',
  pants: '#48586c',
  skin: '#e6c19c',
  hair: '#3a2a20',
  shoes: '#3b4858',
  hood: true,
};

const SHIRTS = ['#d9534f', '#5bc0de', '#5cb85c', '#f0ad4e', '#9b59b6', '#e67e22', '#1abc9c', '#e84393'];
const PANTS = ['#3b4a6b', '#4a4038', '#2f3b52', '#5b4636', '#3e4a3a'];
const SKINS = ['#f2c9a2', '#d9a273', '#c68a5c', '#f7d5b5'];
const HAIRS = ['#2e1f14', '#4a2f1a', '#1c1c1c', '#6b4a2a', '#d9b26a'];

export function villager(
  key: string,
  i: number,
  opts: {female?: boolean; child?: boolean} = {},
): CharacterLook {
  return {
    id: key,
    shirt: SHIRTS[((i % SHIRTS.length) + SHIRTS.length) % SHIRTS.length],
    pants: PANTS[((i % PANTS.length) + PANTS.length) % PANTS.length],
    skin: SKINS[((i % SKINS.length) + SKINS.length) % SKINS.length],
    hair: HAIRS[((i % HAIRS.length) + HAIRS.length) % HAIRS.length],
    female: opts.female,
    scale: opts.child ? 0.68 : 1,
  };
}
