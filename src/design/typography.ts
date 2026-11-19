import { useMemo } from 'react';
import type { TextStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useLayout } from './layout';
import { typeScale, type TypeVariant } from './tokens';

/** Font files loaded at start-up (see app/_layout.tsx). Keys are the family names. */
export const FONT_FILES = {
  Nunito_700Bold: require('../../assets/fonts/Nunito_700Bold.ttf'),
  Nunito_800ExtraBold: require('../../assets/fonts/Nunito_800ExtraBold.ttf'),
  Nunito_900Black: require('../../assets/fonts/Nunito_900Black.ttf'),
  NotoSansJP_500Medium: require('../../assets/fonts/NotoSansJP_500Medium.ttf'),
  NotoSansJP_700Bold: require('../../assets/fonts/NotoSansJP_700Bold.ttf'),
  NotoSansJP_900Black: require('../../assets/fonts/NotoSansJP_900Black.ttf'),
} as const;

const LATIN: Record<number, string> = { 700: 'Nunito_700Bold', 800: 'Nunito_800ExtraBold', 900: 'Nunito_900Black' };
// Japanese glyphs read heavier at the same weight, so each step maps one weight lighter.
const JAPANESE: Record<number, string> = { 700: 'NotoSansJP_500Medium', 800: 'NotoSansJP_700Bold', 900: 'NotoSansJP_900Black' };

export function fontFamilyFor(lang: string, weight: number): string {
  const table = lang.startsWith('ja') ? JAPANESE : LATIN;
  return table[weight] ?? table[700]!;
}

export function textStyleFor(lang: string, variant: TypeVariant, scale: number): TextStyle {
  const t = typeScale[variant];
  const ja = lang.startsWith('ja');
  // Japanese runs a little smaller and looser so kana stay legible and lines do not crowd.
  const size = Math.round(t.size * scale * (ja ? 0.9 : 1));
  const line = Math.round(t.line * scale * (ja ? 1.12 : 1));
  return {
    fontFamily: fontFamilyFor(lang, t.weight),
    fontSize: size,
    lineHeight: line,
    letterSpacing: ja ? 0.4 : variant === 'display' || variant === 'title' ? -0.4 : 0,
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
