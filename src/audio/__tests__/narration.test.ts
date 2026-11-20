/**
 * Regression: reusing one player with replace() after a clip had finished left the next clip
 * silent (title → step 1, and every other step). Each clip must get its own playing player.
 */
type Listener = (s: { didJustFinish?: boolean }) => void;
type FakePlayer = { source: unknown; played: number; removed: boolean; listeners: Listener[]; finish: () => void };
const players: FakePlayer[] = [];

jest.mock('expo-audio', () => ({
  setAudioModeAsync: jest.fn(() => Promise.resolve()),
  createAudioPlayer: jest.fn((source: unknown) => {
    const p: FakePlayer = {
      source, played: 0, removed: false, listeners: [],
      finish: () => p.listeners.forEach((l) => l({ didJustFinish: true })),
    };
    players.push(p);
    return {
      play: () => { p.played++; },
      pause: () => {},
      remove: () => { p.removed = true; },
      replace: () => { throw new Error('replace() must not be used'); },
      seekTo: () => Promise.resolve(),
      addListener: (_: string, l: Listener) => { p.listeners.push(l); return { remove: () => {} }; },
    };
  }),
}));
jest.mock('../clips', () => ({ CLIPS: { en: { title: 1, step1: 2, step2: 3 } } }));
jest.mock('../../store/useApp', () => ({ useApp: { getState: () => ({ sounds: true }) } }));

// eslint-disable-next-line import/first
import { say } from '../narration';

const flush = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => { players.length = 0; });

test('the line after the title plays on its own fresh player', async () => {
  say(['title', 'step1'], 'en');
  await flush();
  expect(players).toHaveLength(1);
  expect(players[0]!.played).toBe(1);
  players[0]!.finish();
  expect(players).toHaveLength(2);
  expect(players[1]!.source).toBe(2);
  expect(players[1]!.played).toBe(1);
  expect(players[0]!.removed).toBe(true);
});

test('every step plays, even right after the previous one finished', async () => {
  for (const key of ['step1', 'step2', 'step1', 'step2']) {
    say([key], 'en');
    await flush();
    const p = players[players.length - 1]!;
    expect(p.played).toBe(1);
    p.finish();
  }
  expect(players).toHaveLength(4);
});

test('a late finish from an old clip does not skip the current one', async () => {
  say(['title', 'step1'], 'en');
  await flush();
  const old = players[0]!;
  say(['step2'], 'en');
  await flush();
  old.finish(); // stale event
  expect(players).toHaveLength(2);
  expect(players[1]!.source).toBe(3);
});
