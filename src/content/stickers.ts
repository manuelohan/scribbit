import { LESSON_STICKERS, UNIVERSAL_STICKERS } from './stickerRegistry';

export type StickerId = string; // 'u:<name>' or 'l:<lessonId>'

export function stickerSource(id: StickerId): number | undefined {
  if (id.startsWith('u:')) return UNIVERSAL_STICKERS[id.slice(2)];
  if (id.startsWith('l:')) return LESSON_STICKERS[id.slice(2)];
  return undefined;
}

export const UNIVERSAL_IDS: StickerId[] = Object.keys(UNIVERSAL_STICKERS).map((k) => `u:${k}`);

/** The reward for finishing a lesson: its own sticker the first time, else a universal one. */
export function rewardFor(lessonId: string, owned: readonly StickerId[]): StickerId {
  const own = `l:${lessonId}`;
  if (LESSON_STICKERS[lessonId] && !owned.includes(own)) return own;
  const fresh = UNIVERSAL_IDS.filter((u) => !owned.includes(u));
  const pool = fresh.length ? fresh : UNIVERSAL_IDS;
  return pool[Math.floor(Math.random() * pool.length)] ?? 'u:star';
}

/** A universal sticker the child does not have yet (challenge rewards). */
export function universalReward(owned: readonly StickerId[]): StickerId {
  const fresh = UNIVERSAL_IDS.filter((u) => !owned.includes(u));
  const pool = fresh.length ? fresh : UNIVERSAL_IDS;
  return pool[Math.floor(Math.random() * pool.length)] ?? 'u:star';
}
