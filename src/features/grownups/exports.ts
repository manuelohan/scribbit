import { File } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { lessonsForTheme } from '../../content/catalogue';
import type { SketchbookEntry } from '../../store/useApp';

function dataUri(uri: string): string | null {
  try {
    return `data:image/png;base64,${new File(uri).base64Sync()}`;
  } catch {
    return null;
  }
}

/** Saves every sketchbook picture to Photos (add-only permission). Returns how many were saved. */
export async function saveAllToPhotos(entries: SketchbookEntry[]): Promise<number> {
  const perm = await MediaLibrary.requestPermissionsAsync(true);
  if (!perm.granted) return -1;
  let n = 0;
  for (const e of entries) {
    if (!e.pictureUri) continue;
    try {
      await MediaLibrary.saveToLibraryAsync(e.pictureUri);
      n++;
    } catch {
      // keep going with the rest
    }
  }
  return n;
}

const PAGE_CSS = `
  @page { margin: 18mm; }
  body { font-family: -apple-system, Helvetica, sans-serif; color: #2B2520; margin: 0; }
  .page { page-break-after: always; text-align: center; padding-top: 6mm; }
  .page:last-child { page-break-after: auto; }
  img { max-width: 100%; max-height: 220mm; }
  h2 { font-size: 20pt; margin: 6mm 0 0; }
`;

export function sketchbookHtml(entries: SketchbookEntry[], titleOf: (lessonId: string) => string): string {
  const pages = entries
    .map((e) => {
      const src = e.pictureUri ? dataUri(e.pictureUri) : null;
      if (!src) return '';
      return `<div class="page"><img src="${src}" /><h2>${titleOf(e.lessonId)}</h2></div>`;
    })
    .join('');
  return `<html><head><meta charset="utf-8"/><style>${PAGE_CSS}</style></head><body>${pages}</body></html>`;
}

export async function printSketchbook(html: string) {
  await Print.printAsync({ html });
}

export async function shareSketchbook(html: string) {
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}

/** Themes where every lesson has been finished at least once. */
export function finishedThemes(themeIds: string[], completed: readonly string[]): string[] {
  return themeIds.filter((t) => {
    const ls = lessonsForTheme(t);
    return ls.length > 0 && ls.every((l) => completed.includes(l.id));
  });
}

export function certificateHtml(o: { title: string; heading: string; body: string; name: string; date: string; brand: string }): string {
  const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
  return `<html><head><meta charset="utf-8"/><style>
    @page { size: A4 landscape; margin: 14mm; }
    body { font-family: -apple-system, Helvetica, sans-serif; color: #2B2520; text-align: center; }
    .frame { border: 6px solid #FFC93C; border-radius: 24px; padding: 18mm 14mm; }
    .small { font-size: 14pt; letter-spacing: 1px; color: #6E655D; }
    h1 { font-size: 40pt; margin: 6mm 0; color: #FF6B57; }
    .name { font-size: 28pt; border-bottom: 2px solid #9C958E; display: inline-block; min-width: 120mm; padding: 2mm 6mm; margin: 4mm 0 8mm; }
    p { font-size: 16pt; }
  </style></head><body><div class="frame">
    <div class="small">${esc(o.title)}</div>
    <h1>${esc(o.heading)}</h1>
    <div class="name">${esc(o.name) || '&nbsp;'}</div>
    <p>${esc(o.body)}</p>
    <p class="small">${esc(o.date)} · ${esc(o.brand)}</p>
  </div></body></html>`;
}
