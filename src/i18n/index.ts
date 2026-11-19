import i18n, { changeLanguage } from 'i18next';
import { getLocales } from 'expo-localization';
import { initReactI18next } from 'react-i18next';

import de from './locales/de.json';
import en from './locales/en.json';
import ja from './locales/ja.json';
import lessonsDe from './locales/lessons/de.json';
import lessonsEn from './locales/lessons/en.json';
import lessonsJa from './locales/lessons/ja.json';

/**
 * Shipped languages. Adding one is data only: a UI file, a generated lesson file
 * (tools/lessons/build.ts) and a narration folder, then one entry here.
 */
export const LANGUAGES = {
  en: { ui: en, lessons: lessonsEn },
  de: { ui: de, lessons: lessonsDe },
  ja: { ui: ja, lessons: lessonsJa },
} as const;

export type Language = keyof typeof LANGUAGES;
export const LANGUAGE_CODES = Object.keys(LANGUAGES) as Language[];

export function isLanguage(tag: string | null | undefined): tag is Language {
  return !!tag && tag in LANGUAGES;
}

export function deviceLanguage(): Language {
  for (const loc of getLocales()) {
    if (isLanguage(loc.languageCode)) return loc.languageCode;
  }
  return 'en';
}

export function initI18n(language?: Language) {
  if (i18n.isInitialized) {
    if (language && i18n.language !== language) changeLanguage(language);
    return i18n;
  }
  const resources = Object.fromEntries(
    LANGUAGE_CODES.map((code) => [code, { translation: { ...LANGUAGES[code].ui, ...LANGUAGES[code].lessons } }]),
  );
  // eslint-disable-next-line import/no-named-as-default-member
  i18n.use(initReactI18next).init({
    resources,
    lng: language ?? deviceLanguage(),
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    returnNull: false,
  });
  return i18n;
}

export default i18n;
