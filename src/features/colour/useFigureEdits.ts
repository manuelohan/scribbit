import { useMemo, useState } from 'react';

import type { ToolStroke } from '../../engine/alive/FigureLayers';

export type StickerPlacement = { key: string; sticker: string; x: number; y: number; size: number; rotate: number };

type Action =
  | { kind: 'fill'; region: number; color: string }
  | { kind: 'stroke'; stroke: ToolStroke }
  | { kind: 'sticker'; placement: StickerPlacement };

/** Every colouring change is an action; undo pops the last one. */
export function useFigureEdits() {
  const [actions, setActions] = useState<Action[]>([]);
  const state = useMemo(() => {
    const fills: Record<number, string> = {};
    const strokes: ToolStroke[] = [];
    const stickers: StickerPlacement[] = [];
    for (const a of actions) {
      if (a.kind === 'fill') fills[a.region] = a.color;
      else if (a.kind === 'stroke') strokes.push(a.stroke);
      else stickers.push(a.placement);
    }
    return { fills, strokes, stickers };
  }, [actions]);
  return {
    ...state,
    canUndo: actions.length > 0,
    fill: (region: number, color: string) => setActions((a) => [...a, { kind: 'fill', region, color }]),
    addStroke: (stroke: ToolStroke) => setActions((a) => [...a, { kind: 'stroke', stroke }]),
    addSticker: (placement: StickerPlacement) => setActions((a) => [...a, { kind: 'sticker', placement }]),
    undo: () => setActions((a) => a.slice(0, -1)),
  };
}
