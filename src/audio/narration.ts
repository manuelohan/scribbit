import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { useApp } from '../store/useApp';
import { CLIPS } from './clips';

let player: AudioPlayer | null = null;
let modeSet = false;
let queue: string[] = [];
let lang = 'en';
let onIdle: (() => void) | null = null;
/** Bumped for every clip; status events from older players are ignored. */
let generation = 0;

async function ensureMode() {
  if (modeSet) return;
  modeSet = true;
  // Narration must be heard even with the iPad's silent switch on; it never ducks other apps' audio forever.
  await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false }).catch(() => {});
}

export function hasClip(key: string, language: string): boolean {
  return !!CLIPS[language]?.[key];
}

function release() {
  if (!player) return;
  player.pause();
  player.remove();
  player = null;
}

function playNext() {
  release();
  const key = queue.shift();
  if (!key) {
    onIdle?.();
    return;
  }
  const source = CLIPS[lang]?.[key];
  if (!source) {
    playNext();
    return;
  }
  // A fresh player per clip: replace() on a player whose last clip had finished loads the next
  // clip but ignores play(), which silenced the line after the title and every other step.
  const mine = ++generation;
  const p = createAudioPlayer(source);
  p.addListener('playbackStatusUpdate', (s) => {
    if (s.didJustFinish && mine === generation) playNext();
  });
  player = p;
  p.play();
}

/** Speak these lines in order, replacing whatever is playing. Silent when sounds are off. */
export function say(keys: string[], language: string, done?: () => void) {
  stop();
  if (!useApp.getState().sounds) {
    done?.();
    return;
  }
  lang = language;
  queue = [...keys];
  onIdle = done ?? null;
  const mine = generation;
  ensureMode().then(() => {
    // Another say() or stop() since this call wins.
    if (mine === generation) playNext();
  });
}

export function stop() {
  generation++;
  queue = [];
  onIdle = null;
  release();
}
