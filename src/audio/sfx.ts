import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

import { useApp } from '../store/useApp';

import { SFX_FILES } from './sfxFiles';

export type SfxName = 'pop' | 'pencil' | 'shutter' | 'confetti' | 'fill' | 'stamp' | 'page' | 'happy' | 'tap';

const players = new Map<SfxName, AudioPlayer>();

/** Preload every effect once so the first tap is instant. */
export function preloadSfx() {
  for (const [name, file] of Object.entries(SFX_FILES) as [SfxName, number][]) {
    if (!players.has(name)) players.set(name, createAudioPlayer(file));
  }
}

export function sfx(name: SfxName, volume = 1) {
  if (!useApp.getState().sounds) return;
  const p = players.get(name) ?? (SFX_FILES[name] ? createAudioPlayer(SFX_FILES[name]!) : null);
  if (!p) return;
  players.set(name, p);
  p.volume = volume;
  p.seekTo(0).catch(() => {});
  p.play();
}
