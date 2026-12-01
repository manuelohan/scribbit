import lessonsDe from '../../i18n/locales/lessons/de.json';
import lessonsEn from '../../i18n/locales/lessons/en.json';
import lessonsJa from '../../i18n/locales/lessons/ja.json';
import { CLIPS } from '../clips';
import { MUSIC_FILES, SFX_FILES } from '../sfxFiles';

const SPOKEN_UI = ['alive.title', 'stickers.new', 'snap.retry', 'snap.thinking', 'mascot.hello', 'locked.ask', 'lesson.tapArrow', 'mascot.great', 'lesson.finish'];

test.each([['en', lessonsEn], ['de', lessonsDe], ['ja', lessonsJa]] as const)('%s has a clip for every lesson line and spoken UI line', (lang, dict) => {
  const clips = CLIPS[lang]!;
  const missing = [...Object.keys(dict), ...SPOKEN_UI].filter((k) => !clips[k]);
  expect(missing).toEqual([]);
});

test('every sound effect the app plays, and the dance loop, is bundled', () => {
  for (const name of ['pop', 'pencil', 'shutter', 'confetti', 'fill', 'stamp', 'page', 'happy', 'tap']) {
    expect(SFX_FILES[name]).toBeTruthy();
  }
  expect(MUSIC_FILES.dance).toBeTruthy();
});
