import { useMemo } from 'react';
import type { TextStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useLayout } from './layout';
import { typeScale, type TypeVariant } from './tokens';

/** Font files loaded at start-up (see app/_layout.tsx). Keys are the family names. */
export const FONT_FILES = {
  Fredoka_500Medium: require('../../assets/fonts/Fredoka_500Medium.ttf'),
  Fredoka_600SemiBold: require('../../assets/fonts/Fredoka_600SemiBold.ttf'),
  Nunito_700Bold: require('../../assets/fonts/Nunito_700Bold.ttf'),
  Nunito_800ExtraBold: require('../../assets/fonts/Nunito_800ExtraBold.ttf'),
  NotoSansJP_500Medium: require('../../assets/fonts/NotoSansJP_500Medium.ttf'),
  NotoSansJP_700Bold: require('../../assets/fonts/NotoSansJP_700Bold.ttf'),
  NotoSansJP_900Black: require('../../assets/fonts/NotoSansJP_900Black.ttf'),
} as const;

export type FontRole = 'round' | 'body' | 'bodyHeavy';

/** Fredoka for titles, buttons and numbers; Nunito for body text. */
const LATIN: Record<FontRole, string> = { round: 'Fredoka_600SemiBold', body: 'Nunito_700Bold', bodyHeavy: 'Nunito_800ExtraBold' };
// Fredoka has no kana or kanji. Japanese glyphs read heavier at the same weight, so body runs one step lighter.
const JAPANESE: Record<FontRole, string> = { round: 'NotoSansJP_700Bold', body: 'NotoSansJP_500Medium', bodyHeavy: 'NotoSansJP_700Bold' };

export function fontFamilyFor(lang: string, role: FontRole): string {
  return (lang.startsWith('ja') ? JAPANESE : LATIN)[role];
}

export function textStyleFor(lang: string, variant: TypeVariant, scale: number): TextStyle {
  const t = typeScale[variant];
  const ja = lang.startsWith('ja');
  // Japanese runs a little smaller and looser so kana stay legible and lines do not crowd.
  // Nothing a child reads goes below 15 pt.
  const size = Math.max(15, Math.round(t.size * scale * (ja ? 0.9 : 1)));
  const line = Math.max(Math.round(size * 1.12), Math.round(t.line * scale * (ja ? 1.14 : 1)));
  return {
    fontFamily: fontFamilyFor(lang, t.font),
    fontSize: size,
    lineHeight: line,
    letterSpacing: ja ? 0.3 : t.font === 'round' && t.size >= 30 ? -0.3 : 0,
  };
}

/** One hook for every piece of text: picks the family per language and the scale per device. */
export function useTypography() {
  const { i18n } = useTranslation();
  const { scale } = useLayout();
  const lang = i18n.language ?? 'en';
  return useMemo(
    () => ({
      lang,
      isJapanese: lang.startsWith('ja'),
      isGerman: lang.startsWith('de'),
      text: (variant: TypeVariant) => textStyleFor(lang, variant, scale),
    }),
    [lang, scale],
  );
}
