/**
 * Line-breaking help for Japanese and German (React Native has no ja phrase breaking or
 * iOS hyphenation for Text).
 */

const WJ = '⁠'; // word joiner: no break here
const SHY = '­'; // soft hyphen: break here with a hyphen if needed

/**
 * Japanese copy marks phrases with spaces (「ちいさな くるま」). Join the characters inside each
 * phrase so lines only break between phrases, never mid-word or before a lone kana.
 * Closing punctuation stays attached to its phrase.
 */
export function keepJaPhrases(text: string): string {
  return text
    .split(/(\s+)/)
    // Phrases longer than 8 characters stay breakable so they can never overflow their box.
    .map((part) => (/^\s+$/.test(part) || [...part].length > 8 ? part : [...part].join(WJ)))
    .join('');
}

const VOWELS = 'aeiouäöüyAEIOUÄÖÜY';

/**
 * Soft hyphens for long German words (≥ 12 letters) at vowel–consonant–vowel boundaries,
 * at least 4 letters from either end. Good enough for kids' UI copy like "Familienfreigabe".
 */
export function hyphenateDe(text: string): string {
  return text.replace(/[A-Za-zÄÖÜäöüß]{12,}/g, (word) => {
    let out = '';
    let last = 0;
    for (let i = 4; i < word.length - 4; i++) {
      const a = word[i - 1]!;
      const b = word[i]!;
      const c = word[i + 1]!;
      if (VOWELS.includes(a) && !VOWELS.includes(b) && VOWELS.includes(c) && i - last >= 3) {
        out += word.slice(last, i) + SHY;
        last = i;
      }
    }
    return out + word.slice(last);
  });
}

export function shapeText(text: string, lang: string, opts: { hyphenate?: boolean } = {}): string {
  if (lang.startsWith('ja')) return keepJaPhrases(text);
  if (lang.startsWith('de') && opts.hyphenate) return hyphenateDe(text);
  return text;
}
