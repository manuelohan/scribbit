import type { SkImage } from '@shopify/react-native-skia';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { say, stop } from '@/audio/narration';
import { sfx } from '@/audio/sfx';
import { MUSIC_FILES } from '@/audio/sfxFiles';
import { lessonById } from '@/content/catalogue';
import { rewardFor, stickerSource, UNIVERSAL_IDS } from '@/content/stickers';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { springs } from '@/design/motion';
import { BigButton, SpeechBubble, Txt } from '@/design/primitives';
import { colors, space } from '@/design/tokens';
import { alignAnchors, eyeRadius } from '@/engine/alive/align';
import { Confetti } from '@/engine/alive/Confetti';
import { paletteImage, type PlacedSticker } from '@/engine/alive/FigureLayers';
import { liftPhoto, qaColour } from '@/engine/alive/lift';
import type { Motion, RigInput } from '@/engine/alive/rig';
import { AliveStage, type StageMode } from '@/features/alive/AliveStage';
import { inkSnapshot, loadSkImage, savePicture, snapshotFigure } from '@/features/alive/compose';
import { DanceRail, StickerRail, SwatchRail, ToolRail } from '@/features/colour/ColourRails';
import { SWATCHES, WIDTHS, type Tool } from '@/features/colour/tools';
import { useFigureEdits } from '@/features/colour/useFigureEdits';
import { finishedThemes } from '@/features/grownups/exports';
import { useSession } from '@/features/lesson/session';
import { Mascot } from '@/features/mascot/Mascot';
import { useApp } from '@/store/useApp';

type Loaded = { lines: SkImage; regions: SkImage; width: number; height: number };

export default function AliveScreen() {
  const { id } = useLocalSearchParams<{ id: string; source?: string }>();
  const lesson = lessonById(id ?? '');
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const reduce = useReducedMotion();
  const session = useSession();
  const app = useApp();
  const edits = useFigureEdits();

  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState<StageMode>('alive');
  const [dancing, setDancing] = useState(false);
  const [tool, setTool] = useState<Tool>('fill');
  const [color, setColor] = useState(SWATCHES[3]!);
  const [sticker, setSticker] = useState(UNIVERSAL_IDS[0] ?? 'u:star');
  const [stickerImages, setStickerImages] = useState<Record<string, SkImage>>({});
  const [texture, setTexture] = useState<SkImage | null>(null);
  const [confetti, setConfetti] = useState(0);
  const [sparkle, setSparkle] = useState<{ n: number; x: number; y: number }>({ n: 0, x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const motion = useSharedValue<Motion>('still');
  const [motionJs, setMotionJs] = useState<Motion>('bounce');
  const hop = useSharedValue(0);
  const lift = useSharedValue(0.9);
  const music = useRef<AudioPlayer | null>(null);

  // 1. Get a lift: from the photo (already done on the Snap screen) or from the on-screen ink.
  useEffect(() => {
    let alive = true;
    (async () => {
      let result = session.lift;
      if (!result && session.strokes.length > 0) {
        const uri = await inkSnapshot(session.strokes);
        result = await liftPhoto(uri, true);
        // On-screen ink is always the child's own drawing: any lines at all come alive.
        if (result && result.bbox.width > 0) session.setLift(result, 'screen');
        else result = null;
      }
      if (!result) {
        if (alive) setFailed(true);
        return;
      }
      const [lines, regions] = await Promise.all([loadSkImage(result.linesPng), loadSkImage(result.regionsPng)]);
      if (!alive) return;
      if (!lines || !regions) setFailed(true);
      else setLoaded({ lines, regions, width: result.width, height: result.height });
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rig: RigInput | null = useMemo(() => {
    const r = session.lift;
    if (!lesson || !r) return null;
    const { anchors } = alignAnchors(lesson, r.bbox);
    return { rig: lesson.rig, box: r.bbox, ...anchors };
  }, [lesson, session.lift]);
  const eyeR = useMemo(() => (lesson && session.lift ? eyeRadius(lesson, alignAnchors(lesson, session.lift.bbox).transform) : 20), [lesson, session.lift]);
  const palette = useMemo(() => paletteImage(edits.fills), [edits.fills]);

  const placed: PlacedSticker[] = useMemo(
    () => edits.stickers.filter((s) => stickerImages[s.sticker]).map((s) => ({ ...s, image: stickerImages[s.sticker]! })),
    [edits.stickers, stickerImages],
  );

  // 2. Rebuild the mesh texture whenever the figure is alive and its colours changed.
  useEffect(() => {
    if (!loaded || mode !== 'alive') return;
    let alive = true;
    snapshotFigure({ ...loaded, palette, strokes: edits.strokes, stickers: placed }).then((img) => alive && setTexture(img));
    return () => {
      alive = false;
    };
  }, [loaded, mode, palette, edits.strokes, placed]);

  // 3. The "It's alive!" moment.
  useEffect(() => {
    if (!loaded || !texture) return;
    if (lift.value > 0.95) return;
    lift.value = reduce ? withTiming(1, { duration: 220 }) : withSpring(1, { ...springs.card, damping: 9 });
    setTimeout(() => {
      motion.value = reduce ? 'still' : 'idle';
      if (!reduce) hop.value = withSequence(withSpring(1, springs.tap), withSpring(0, springs.card));
    }, 300);
    if (!reduce) setConfetti((c) => c + 1);
    sfx('happy');
    say(['alive.title'], i18n.language);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, texture]);

  // Dance music loops only while dancing (and when a grown-up left music on).
  useEffect(() => {
    const src = MUSIC_FILES.dance;
    if (dancing && app.music && src) {
      if (!music.current) {
        music.current = createAudioPlayer(src);
        music.current.loop = true;
        music.current.volume = 0.6;
      }
      music.current.seekTo(0).catch(() => {});
      music.current.play();
    } else {
      music.current?.pause();
    }
  }, [dancing, app.music]);
  useEffect(() => () => {
    music.current?.remove();
    stop();
  }, []);

  const ensureSticker = useCallback(async (s: string) => {
    if (stickerImages[s]) return;
    const src = stickerSource(s);
    const img = src ? await loadSkImage(src) : null;
    if (img) setStickerImages((m) => ({ ...m, [s]: img }));
  }, [stickerImages]);

  if (!lesson) return null;
  const landscape = L.isTablet && L.isLandscape;
  const sideW = landscape ? 2 * (88 + space.sm) : 0;
  const stageW = L.width - insets.left - insets.right - L.gutter * 2 - (landscape ? sideW * 2 + space.lg * 2 : 0);
  const titleH = L.isTablet ? 84 : 56;
  const bottomH = 88 + space.lg;
  const railsH = landscape ? 0 : 2 * (88 + space.md);
  const stageH = L.height - insets.top - insets.bottom - titleH - bottomH - railsH - space.lg;
  const ownedStickers = [...app.stickers.filter((s) => s.startsWith('l:')), ...UNIVERSAL_IDS];

  const goColour = () => {
    setMode('colour');
    setDancing(false);
    motion.value = 'still';
  };
  const goDance = () => {
    // Dev-only: colour the drawing first so store screenshots are reproducible.
    if (qaColour() && session.lift && edits.strokes.length === 0 && Object.keys(edits.fills).length === 0) {
      const kid = ['#FF9F45', '#FF9F45', '#FFC93C', '#F7C98B', '#FF6B57', '#A98BFF', '#4FB3FF', '#6CBF4E', '#C2416B', '#5ED3A0'];
      for (let r = 1; r <= Math.min(10, session.lift.regionCount); r++) edits.fill(r, kid[r - 1]!);
    }
    setMode('alive');
    setDancing(true);
    motion.value = reduce ? 'pulse' : motionJs;
    if (!reduce) hop.value = withSequence(withSpring(1, springs.tap), withSpring(0, springs.card));
  };
  const pickDance = (m: Motion) => {
    setMotionJs(m);
    motion.value = reduce ? 'pulse' : m;
  };
  const save = async () => {
    if (!loaded || !session.lift || saving) return;
    setSaving(true);
    stop();
    const entryId = `${lesson.id}-${Date.now()}`;
    const files = await savePicture(entryId, { ...loaded, palette, strokes: edits.strokes, stickers: placed }, session.lift.linesPng, session.lift.regionsPng, session.lift.bbox);
    app.addEntry({ id: entryId, lessonId: lesson.id, linesUri: files.linesUri, regionsUri: files.regionsUri, pictureUri: files.pictureUri, createdAt: Date.now(), source: session.source });
    const before = finishedThemes([lesson.theme], app.completed).length > 0;
    app.completeLesson(lesson.id);
    const after = finishedThemes([lesson.theme], useApp.getState().completed).length > 0;
    const reward = rewardFor(lesson.id, app.stickers);
    const isNew = app.addSticker(reward);
    sfx('stamp');
    const extra = `${isNew ? `&sticker=${encodeURIComponent(reward)}` : ''}${!before && after ? `&themeDone=${lesson.theme}` : ''}`;
    router.replace(`/sketchbook?new=${entryId}${extra}`);
  };

  if (failed) {
    return (
      <View style={[styles.screen, styles.center, { paddingTop: insets.top }]}>
        <Mascot pose="think" size={220} />
        <SpeechBubble tail="bottom">
          <Txt variant="heading">{t('snap.retry')}</Txt>
        </SpeechBubble>
        <BigButton label={t('lesson.back')} color="sun" icon={<Icon name="back" size={32} />} onPress={() => router.back()} />
      </View>
    );
  }

  const colourRails = mode === 'colour';
  const leftRail = colourRails ? (
    <ToolRail tool={tool} onTool={(x) => { setTool(x); if (x === 'sticker') ensureSticker(sticker); }} onUndo={edits.undo} canUndo={edits.canUndo} horizontal={!landscape} />
  ) : null;
  const rightRail = colourRails ? (
    tool === 'sticker' ? (
      <StickerRail stickers={ownedStickers} selected={sticker} onPick={(s) => { setSticker(s); ensureSticker(s); }} horizontal={!landscape} />
    ) : (
      <SwatchRail color={color} onColor={setColor} horizontal={!landscape} />
    )
  ) : dancing ? (
    <DanceRail motion={motionJs} onMotion={pickDance} horizontal={!landscape} />
  ) : null;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.xs, paddingBottom: insets.bottom + space.sm, paddingHorizontal: insets.left + L.gutter }]}>
      <View style={[styles.title, { height: titleH }]}>
        <Animated.View entering={reduce ? undefined : ZoomIn.springify().damping(10)}>
          <Txt variant={L.isTablet ? 'display' : 'title'} color="coral">{t('alive.title')}</Txt>
        </Animated.View>
        <View style={styles.mascot} pointerEvents="none">
          <Mascot pose="jump" eventKey={`${!!texture}-${dancing}`} size={L.isTablet ? 120 : 72} />
        </View>
      </View>

      <View style={[styles.middle, { gap: space.lg }]}>
        {landscape && <View style={[styles.side, { width: sideW }]}>{leftRail}</View>}
        <View style={{ width: stageW, height: stageH }}>
          {loaded && rig ? (
            <AliveStage
              width={stageW}
              height={stageH}
              image={{ ...loaded, palette }}
              texture={texture}
              mode={mode}
              rig={rig}
              motion={motion}
              hop={hop}
              lift={lift}
              eyeRadius={eyeR}
              strokes={edits.strokes}
              stickers={placed}
              fills={edits.fills}
              tool={tool}
              color={color}
              toolWidth={tool === 'crayon' ? WIDTHS.crayon : tool === 'glitter' ? WIDTHS.glitter : WIDTHS.rainbow}
              onFill={(region) => {
                sfx('fill', 0.7);
                edits.fill(region, color);
              }}
              onStroke={(points) => edits.addStroke({ tool: tool === 'glitter' ? 'glitter' : tool === 'rainbow' ? 'rainbow' : 'crayon', color, points, width: tool === 'crayon' ? WIDTHS.crayon : tool === 'glitter' ? WIDTHS.glitter : WIDTHS.rainbow })}
              onStickerTap={(x, y) => {
                const size = Math.max(rig.box.width, rig.box.height) * 0.2;
                sfx('stamp', 0.8);
                ensureSticker(sticker);
                edits.addSticker({ key: `${Date.now()}`, sticker, x, y, size, rotate: (Math.random() - 0.5) * 0.4 });
              }}
              onFigureTap={(x, y) => {
                sfx('pop', 0.7);
                setSparkle((s) => ({ n: s.n + 1, x, y }));
                if (!reduce) hop.value = withSequence(withSpring(0.6, springs.tap), withDelay(80, withSpring(0, springs.card)));
              }}
            />
          ) : (
            <View style={styles.center}>
              <Mascot pose="think" size={200} />
              <Txt variant="heading" color="inkSoft">{t('snap.thinking')}</Txt>
            </View>
          )}
          {sparkle.n > 0 && <Confetti trigger={sparkle.n} width={stageW} height={stageH} burst={{ x: sparkle.x, y: sparkle.y }} />}
        </View>
        {landscape && <View style={[styles.side, { width: sideW }]}>{rightRail}</View>}
      </View>

      {!landscape && (mode === 'colour' || dancing) && (
        <View style={{ height: railsH, justifyContent: 'center' }}>
          {leftRail}
          {rightRail}
        </View>
      )}

      <View style={[styles.bottom, { height: bottomH }]}>
        <BigButton label={t('alive.color')} color="sky" textColor="paper" icon={<Icon name="bucket" size={L.isTablet ? 32 : 44} color="paper" />} iconOnly={!L.isTablet} onPress={goColour} testID="alive-colour"
          style={[styles.grow, mode === 'colour' && styles.on]} />
        <BigButton label={t('alive.dance')} color="lilac" textColor="paper" icon={<Icon name="dance" size={L.isTablet ? 32 : 44} color="paper" />} iconOnly={!L.isTablet} onPress={goDance} testID="alive-dance"
          style={[styles.grow, dancing && styles.on]} />
        <BigButton label={t('alive.save')} color="sun" icon={<Icon name="book" size={L.isTablet ? 32 : 44} />} iconOnly={!L.isTablet} onPress={save} disabled={saving || !loaded} testID="alive-save" style={styles.grow} />
      </View>
      {confetti > 0 && <Confetti trigger={confetti} width={L.width} height={L.height} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
  title: { alignItems: 'center', justifyContent: 'center' },
  mascot: { position: 'absolute', right: 0, top: 0 },
  middle: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  side: { alignItems: 'center', justifyContent: 'center' },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm, paddingTop: space.md },
  on: { borderWidth: 4, borderColor: colors.ink },
  grow: { flex: 1, minWidth: 0, paddingHorizontal: space.md },
});
