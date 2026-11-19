import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { useApp } from '../store/useApp';
import { CLIPS } from './clips';

let player: AudioPlayer | null = null;
let modeSet = false;
let queue: string[] = [];
let lang = 'en';
let onIdle: (() => void) | null = null;

async function ensureMode() {
  if (modeSet) return;
  modeSet = true;
  // Narration must be heard even with the iPad's silent switch on; it never ducks other apps' audio forever.
  await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false }).catch(() => {});
}

export function hasClip(key: string, language: string): boolean {
  return !!CLIPS[language]?.[key];
}

function playNext() {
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
  if (!player) {
    player = createAudioPlayer(source);
    player.addListener('playbackStatusUpdate', (s) => {
      if (s.didJustFinish) playNext();
    });
  } else {
    player.replace(source);
  }
  player.seekTo(0).catch(() => {});
  player.play();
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
  ensureMode().then(playNext);
}

export function stop() {
  queue = [];
  onIdle = null;
  player?.pause();
}
