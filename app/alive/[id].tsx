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
import { rewardFor, stickerSource, universalReward, UNIVERSAL_IDS } from '@/content/stickers';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { springs } from '@/design/motion';
import { ScreenBackground } from '@/design/paper';
import { Button, Card, RoundButton, SpeechBubble, Txt } from '@/design/primitives';
import { colors, space } from '@/design/tokens';
import { alignAnchors, eyeRadius } from '@/engine/alive/align';
import { Confetti } from '@/engine/alive/Confetti';
import { paletteImage, type PlacedSticker } from '@/engine/alive/FigureLayers';
import { liftPhoto, qaColour } from '@/engine/alive/lift';
import type { Motion, RigInput } from '@/engine/alive/rig';
import { AliveStage, type StageMode } from '@/features/alive/AliveStage';
import { inkSnapshot, loadSkImage, savePicture, snapshotFigure } from '@/features/alive/compose';
import { StageDecor } from '@/features/alive/StageDecor';
import { MoveChips, PaletteCard, SizePicker } from '@/features/colour/Palette';
import { isStrokeTool, SIZES, STICKER_SIZES, SWATCHES, WIDTHS, type Tool } from '@/features/colour/tools';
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
  const [color, setColor] = useState(SWATCHES[0]!);
  const [size, setSize] = useState(1);
  const [stickerSize, setStickerSize] = useState(1);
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
        const uri = await inkSnapshot(session.strokes, session.styles);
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

  // 2. Rebuild the mesh texture whenever the figure is alive and its colours changed. Stickers are
  // not part of it: they are drawn on top and stay still while the figure dances.
  useEffect(() => {
    if (!loaded || mode !== 'alive') return;
    let alive = true;
    snapshotFigure({ ...loaded, palette, strokes: edits.strokes, stickers: [] }).then((img) => alive && setTexture(img));
    return () => {
      alive = false;
    };
  }, [loaded, mode, palette, edits.strokes]);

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
    if (lesson) app.earnStars(lesson.id, 'alive');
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
  const ownedStickers = [...app.stickers.filter((s) => s.startsWith('l:')), ...UNIVERSAL_IDS];

  const goColour = () => {
    setMode('colour');
    setDancing(false);
    motion.value = 'still';
  };
  const pickMove = (m: Motion) => {
    // Dev-only: colour the drawing first so store screenshots are reproducible.
    if (qaColour() && session.lift && edits.strokes.length === 0 && Object.keys(edits.fills).length === 0) {
      const kid = ['#FF9F45', '#FF9F45', '#FFC93C', '#F7C98B', '#FF6B57', '#A98BFF', '#4FB3FF', '#6CBF4E', '#C2416B', '#5ED3A0'];
      for (let r = 1; r <= Math.min(10, session.lift.regionCount); r++) edits.fill(r, kid[r - 1]!);
    }
    setMotionJs(m);
    setMode('alive');
    setDancing(true);
    motion.value = reduce ? 'pulse' : m;
    if (!reduce) hop.value = withSequence(withSpring(1, springs.tap), withSpring(0, springs.card));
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
    // Stars for doing it (never for how it looks), then today's sticker challenges.
    app.earnStars(lesson.id, 'alive');
    app.earnStars(lesson.id, 'saved');
    const gained = (useApp.getState().stars[lesson.id] ?? 0) - session.starsAtStart;
    const used = [...Object.values(edits.fills), ...edits.strokes.filter((x) => x.tool !== 'eraser').map((x) => x.color)];
    const challengesDone = app.recordSave(lesson.id, lesson.theme, used);
    const reward = rewardFor(lesson.id, useApp.getState().stickers);
    const isNew = app.addSticker(reward);
    challengesDone.forEach(() => app.addSticker(universalReward(useApp.getState().stickers)));
    sfx('stamp');
    const q = new URLSearchParams({ gained: String(Math.max(0, gained)) });
    if (isNew) q.set('sticker', reward);
    if (challengesDone.length) q.set('challenges', String(challengesDone.length));
    if (!before && after) q.set('themeDone', lesson.theme);
    router.replace(`/complete/${entryId}?${q.toString()}`);
  };
  const drawAgain = () => {
    stop();
    useSession.setState({ lessonId: null });
    router.replace(`/lesson/${lesson.id}`);
  };

  if (failed) {
    return (
      <View style={[styles.screen, styles.center, { paddingTop: insets.top }]}>
        <ScreenBackground name="alive" />
        <Mascot pose="think" size={220} />
        <SpeechBubble>
          <Txt variant="heading">{t('snap.retry')}</Txt>
        </SpeechBubble>
        <Button kind="secondary" label={t('lesson.back')} icon={<Icon name="back" size={24} />} onPress={() => router.back()} />
      </View>
    );
  }

  // Layout (v2 reference): title, the photo card, move chips, the palette card, then the buttons.
  // Landscape iPads put the chips, palette and buttons in a column beside the stage.
  const landscape = L.isTablet && L.isLandscape;
  const headH = L.isTablet ? L.s(64) : 52;
  const top = insets.top + (L.isTablet ? L.s(10) : 6);
  const stageTop = top + headH + (L.isTablet ? L.s(36) : 14);
  const chipsH = L.isTablet ? L.s(61) : 51;
  const paletteH = L.isTablet ? L.s(212) : 128;
  const buttonsH = L.isTablet ? L.s(75) : 63;
  const bottom = (L.isTablet ? L.s(40) : 10) + insets.bottom;
  const gapA = L.isTablet ? L.s(26) : 12;
  const gapB = L.isTablet ? L.s(25) : 12;
  const gapC = L.isTablet ? L.s(30) : 14;
  const innerW = L.width - insets.left - insets.right - L.gutter * 2;
  const railW = landscape ? Math.min(L.s(520), innerW * 0.46) : innerW;
  const stageW = landscape ? innerW - railW - L.s(28) : innerW;
  const stageH = landscape
    ? L.height - stageTop - bottom
    : L.height - stageTop - gapA - chipsH - gapB - paletteH - gapC - buttonsH - bottom;
  const showMotion: Motion | null = dancing ? motionJs : null;
  const radius = L.isTablet ? L.s(40) : 28;
  const strokeTool = isStrokeTool(tool) ? tool : null;
  // Widths are tuned for a 1024 px lift; the lift is now about twice that, so they scale with it.
  const liftScale = loaded ? Math.max(loaded.width, loaded.height) / 1024 : 1;
  const toolWidth = (strokeTool ? WIDTHS[strokeTool] : WIDTHS.crayon) * SIZES[size]! * liftScale;
  const inset = L.isTablet ? L.s(22) : 12;

  const stage = (
    <Card radius={radius} bg={colors.paper} style={{ width: stageW, height: stageH }}>
      <View style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}>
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
            toolWidth={toolWidth}
            onFill={(region) => {
              sfx('fill', 0.7);
              edits.fill(region, color);
            }}
            onStroke={(points) => {
              const kind = strokeTool ?? 'crayon';
              edits.addStroke({ tool: kind, color, points, width: WIDTHS[kind] * SIZES[size]! * liftScale });
            }}
            onStickerTap={(x, y) => {
              const size = Math.max(rig.box.width, rig.box.height) * STICKER_SIZES[stickerSize]!;
              sfx('stamp', 0.8);
              ensureSticker(sticker);
              edits.addSticker({ key: `${Date.now()}`, sticker, x, y, size, rotate: (Math.random() - 0.5) * 0.4 });
            }}
            onStickerResize={(key, next) => edits.resizeSticker(key, next)}
            onFigureTap={(x, y) => {
              sfx('pop', 0.7);
              setSparkle((s) => ({ n: s.n + 1, x, y }));
              if (!reduce) hop.value = withSequence(withSpring(0.6, springs.tap), withDelay(80, withSpring(0, springs.card)));
            }}
          />
        ) : (
          <View style={styles.center}>
            <Mascot pose="think" size={L.isTablet ? 200 : 140} />
            <Txt variant="subheading" color="cocoaSoft">{t('snap.thinking')}</Txt>
          </View>
        )}
        {loaded && <StageDecor width={stageW} height={stageH} motion={showMotion} />}
        {sparkle.n > 0 && <Confetti trigger={sparkle.n} width={stageW} height={stageH} burst={{ x: sparkle.x, y: sparkle.y }} />}
      </View>
      <View style={[styles.photoChip, { left: L.isTablet ? L.s(24) : 14, top: L.isTablet ? L.s(22) : 12, height: L.isTablet ? L.s(40) : 32 }]} pointerEvents="none">
        <View style={styles.photoDot} />
        <Txt variant="small" color="white" numberOfLines={1}>{t(session.source === 'paper' ? 'alive.photoChip' : 'alive.screenChip')}</Txt>
      </View>
      {edits.canUndo && (
        <View style={{ position: 'absolute', right: inset, top: inset }}>
          <RoundButton label={t('tool.undo')} size={L.isTablet ? L.s(64) : 48} bg="#FFF3D6" onPress={edits.undo} testID="alive-undo">
            <Icon name="undo" size={L.isTablet ? 28 : 24} />
          </RoundButton>
        </View>
      )}
      {mode === 'colour' && strokeTool && (
        <View style={{ position: 'absolute', left: inset, bottom: inset }}>
          <SizePicker size={size} onSize={setSize} color={strokeTool === 'eraser' ? colors.cocoaSoft : strokeTool === 'rainbow' ? colors.grape : strokeTool === 'glitter' ? colors.sun : color} />
        </View>
      )}
      {mode === 'colour' && tool === 'sticker' && rig && (
        <View style={{ position: 'absolute', left: inset, bottom: inset }}>
          <SizePicker
            size={stickerSize}
            color={colors.grape}
            onSize={(i) => {
              setStickerSize(i);
              // The sticker just placed takes the new size too, so the child sees it change.
              if (edits.lastSticker) edits.resizeSticker(edits.lastSticker, Math.max(rig.box.width, rig.box.height) * STICKER_SIZES[i]!);
            }}
          />
        </View>
      )}
    </Card>
  );

  const controls = (
    <>
      <MoveChips motion={showMotion} onMotion={pickMove} />
      <View style={{ height: gapB }} />
      <PaletteCard
        color={color}
        onColor={(c) => {
          setColor(c);
          if (tool === 'sticker') setTool('fill');
          goColour();
        }}
        tool={mode === 'colour' ? tool : null}
        onTool={(x) => {
          setTool(x);
          if (x === 'sticker') ensureSticker(sticker);
          goColour();
        }}
        stickers={ownedStickers}
        sticker={sticker}
        onSticker={(x) => {
          setSticker(x);
          ensureSticker(x);
        }}
      />
      <View style={{ height: gapC }} />
      <View style={[styles.buttons, { gap: L.isTablet ? L.s(16) : 10 }]}>
        <Button kind="secondary" label={t('alive.drawAgain')} onPress={drawAgain} testID="alive-again" style={{ flex: 1 }} size={L.isTablet ? 'lg' : 'md'} />
        <Button label={t('alive.save')} onPress={save} disabled={saving || !loaded} testID="alive-save" style={{ flex: 1.6 }} size={L.isTablet ? 'lg' : 'md'} />
      </View>
    </>
  );

  return (
    <View style={styles.screen}>
      <ScreenBackground name="alive" />
      <View style={[styles.head, { top, left: insets.left + L.gutter, right: insets.right + L.gutter, height: headH }]}>
        <RoundButton label={t('lesson.back')} size={headH} onPress={() => router.back()} testID="alive-back">
          <Icon name="back" size={L.isTablet ? 26 : 22} />
        </RoundButton>
        <View style={{ flex: 1, alignItems: 'center', minWidth: 0 }}>
          {/* Full width: the shrink-to-fit title measured inside a zero-width wrapper during the zoom-in
              and came out a few pixels tall on a real iPhone. */}
          <Animated.View entering={reduce ? undefined : ZoomIn.springify().damping(12)} style={{ alignSelf: 'stretch' }}>
            <Txt variant="title" align="center" numberOfLines={1} fit style={!L.isTablet ? { fontSize: 30, lineHeight: 34 } : undefined}>{t('alive.title')}</Txt>
          </Animated.View>
          <Txt variant="bodyBold" color="cocoaSoft" numberOfLines={1} fit style={{ marginTop: 4, fontSize: L.isTablet ? L.s(17) : 15 }}>
            {t('alive.subtitle', { title: t(lesson.titleKey) })}
          </Txt>
        </View>
        <RoundButton label={t('lesson.hearAgain')} size={headH} onPress={() => say(['alive.title'], i18n.language)} testID="alive-speak">
          <Icon name="speaker" size={L.isTablet ? 26 : 22} />
        </RoundButton>
      </View>

      <View style={{ position: 'absolute', top: stageTop, left: insets.left + L.gutter, flexDirection: 'row', gap: L.s(28) }}>
        {stage}
        {landscape && <View style={{ width: railW, justifyContent: 'center' }}>{controls}</View>}
      </View>

      {/* Bunny cheers from the stage's bottom corner, whole and inside the screen. */}
      <View
        style={{
          position: 'absolute',
          left: insets.left + L.gutter + stageW - (L.isTablet ? L.s(150) : 92),
          top: stageTop + stageH - (L.isTablet ? L.s(160) : 96),
          transform: [{ rotate: '6deg' }],
        }}
        pointerEvents="none"
      >
        <Mascot pose="cheer" eventKey={`${!!texture}-${dancing}`} size={L.isTablet ? L.s(180) : 100} />
      </View>

      {!landscape && (
        <View style={{ position: 'absolute', top: stageTop + stageH + gapA, left: insets.left + L.gutter, right: insets.right + L.gutter }}>
          {controls}
        </View>
      )}
      {confetti > 0 && <Confetti trigger={confetti} width={L.width} height={L.height} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
  head: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 16 },
  photoChip: {
    position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16,
    borderRadius: 999, backgroundColor: colors.mint,
  },
  photoDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.white },
  buttons: { flexDirection: 'row', alignItems: 'center' },
});
