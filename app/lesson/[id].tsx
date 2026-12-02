import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation, Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { say, stop } from '@/audio/narration';
import { sfx } from '@/audio/sfx';
import { allStrokes, goalArt, lessonById } from '@/content/catalogue';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { DotPaper, ScreenBackground } from '@/design/paper';
import { Button, Card, RoundButton, SpeechBubble, StepDots, Txt } from '@/design/primitives';
import { colors } from '@/design/tokens';
import { DrawingPad } from '@/engine/draw/DrawingPad';
import { PENCIL_COLOURS, type InkTool } from '@/engine/draw/ink';
import { StrokeReveal } from '@/engine/lesson/StrokeReveal';
import { strokeData } from '@/engine/lesson/strokeData';
import { qaTraced } from '@/engine/alive/lift';
import { combined } from '@/engine/paths';
import { GoalImage } from '@/features/home/GoalImage';
import { coverage } from '@/features/lesson/coverage';
import { FinishCard } from '@/features/lesson/FinishCard';
import { useSession } from '@/features/lesson/session';
import { PencilColours, ToolSlots, type TrayTool } from '@/features/lesson/ToolTray';
import { Mascot } from '@/features/mascot/Mascot';
import { isUnlocked, useEntitlements } from '@/store/entitlements';
import { useApp } from '@/store/useApp';

export default function LessonScreen() {
  const { id, step: stepParam } = useLocalSearchParams<{ id: string; step?: string }>();
  const lesson = lessonById(id ?? '');
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const owned = useEntitlements((s) => s.owned);
  const mode = useApp((s) => s.drawMode);
  const setMode = useApp((s) => s.setDrawMode);
  const earnStars = useApp((s) => s.earnStars);
  const session = useSession();
  const [step, setStep] = useState(() => Math.max(0, Math.min((lesson?.steps.length ?? 1) - 1, Number(stepParam ?? 0) || 0)));
  const [replay, setReplay] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [tool, setTool] = useState<InkTool>('pencil');
  const [colour, setColour] = useState<string>(PENCIL_COLOURS[0]);
  const reduce = useReducedMotion();
  // Auto-advance (on-screen drawing): the child's ink since this step began is checked against the
  // dotted guide; once it is traced the guide turns mint, the bunny cheers and the next step starts.
  const [traced, setTraced] = useState(false);
  const [revealed, setRevealed] = useState(false);
  // Last step traced on screen: a card offers to bring the drawing to life ("Keep drawing" closes it).
  const [finishOpen, setFinishOpen] = useState(false);
  const [finishDismissed, setFinishDismissed] = useState(false);
  const stepInk = useRef(0);

  // The finished drawing's outline in viewBox units (plus room for line width and start dots).
  const outline = useMemo(() => {
    if (!lesson) return { x: 0, y: 0, w: 1000, h: 1000 };
    const b = combined(allStrokes(lesson)).computeTightBounds();
    const m = 45;
    return { x: b.x - m, y: b.y - m, w: b.width + m * 2, h: b.height + m * 2 };
  }, [lesson]);

  const locked = !lesson || !isUnlocked(lesson, owned);
  useEffect(() => {
    if (lesson && locked) router.replace(`/theme/${lesson.theme}`);
  }, [lesson, locked]);
  useEffect(() => {
    if (lesson) session.start(lesson.id, useApp.getState().stars[lesson.id] ?? 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.id]);

  // A new step starts with a clean slate: only ink drawn from now on counts towards this step.
  useEffect(() => {
    stepInk.current = useSession.getState().strokes.length;
    setTraced(false);
    setRevealed(false);
    setFinishOpen(false);
    setFinishDismissed(false);
  }, [step, lesson?.id]);

  const guides = useMemo(() => (lesson?.steps[step]?.strokes ?? []).map((d) => strokeData(d).samples), [lesson, step]);
  useEffect(() => {
    if (!lesson || mode !== 'screen' || traced) return;
    const from = Math.min(stepInk.current, session.strokes.length);
    stepInk.current = from;
    const ink = session.strokes.slice(from).filter((_, i) => session.styles[from + i]?.tool !== 'eraser');
    if (ink.length === 0 || !(qaTraced() || coverage(guides, ink).traced)) return;
    setTraced(true);
    sfx('pop', 0.8);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.strokes]);

  // Traced: cheer, then move on after a beat (the last step keeps its button: it starts the camera).
  const nextRef = useRef<() => void>(() => {});
  const isLast = !!lesson && step === lesson.steps.length - 1;
  // The beat restarts whenever the child is mid-stroke, so the step never changes under a finger.
  useEffect(() => {
    if (!traced || isLast || drawing) return;
    const timer = setTimeout(() => nextRef.current(), 1100);
    return () => clearTimeout(timer);
  }, [traced, isLast, drawing]);

  // The last step, traced on screen: once the finger lifts, the finish card appears.
  useEffect(() => {
    if (!traced || !isLast || drawing || finishDismissed || mode !== 'screen') return;
    const timer = setTimeout(() => setFinishOpen(true), 900);
    return () => clearTimeout(timer);
  }, [traced, isLast, drawing, finishDismissed, mode]);

  // The button to tap pulses gently (a child's cue): on paper once the guide has drawn itself (the
  // arrow, or "Snap my drawing" on the last step), on screen once the finish card was closed.
  const pulse = useSharedValue(1);
  const pulsing = !reduce && ((revealed && mode === 'paper') || (isLast && finishDismissed && mode === 'screen'));
  useEffect(() => {
    cancelAnimation(pulse);
    if (pulsing) pulse.value = withRepeat(withTiming(1.08, { duration: 650, easing: Easing.inOut(Easing.sin) }), -1, true);
    else pulse.value = withTiming(1, { duration: 150 });
  }, [pulsing, pulse]);
  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  const sayKey = lesson?.steps[step]?.sayKey;
  const speak = useCallback(() => {
    if (sayKey) say([sayKey], i18n.language);
  }, [sayKey, i18n.language]);
  useEffect(() => {
    // The lesson opens with its name ("Sleepy Fox!"), then the first step.
    if (step === 0 && lesson && sayKey) say(mode === 'paper' ? [lesson.titleKey, sayKey, 'lesson.tapArrow'] : [lesson.titleKey, sayKey], i18n.language);
    else speak();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speak]);
  useEffect(() => () => stop(), []);

  if (!lesson || locked) return null;
  const total = lesson.steps.length;
  const last = step === total - 1;
  const onScreen = mode === 'screen';
  const trayTool: TrayTool = onScreen ? tool : 'paper';

  // Layout (v2 reference, 820 × 1180): top bar, the dot-paper canvas card, the bunny's line with
  // the pencil colours, then the tool tray. Landscape iPads move the bunny and colours beside the card.
  const landscape = L.isTablet && L.isLandscape;
  const topH = L.isTablet ? L.s(64) : 52;
  const trayH = L.isTablet ? L.s(116) : 0;
  const phoneTrayH = 62 + 16 + 12 + 63; // tools card + gap + buttons row
  const bottomPad = (L.isTablet ? L.s(28) : 8) + insets.bottom;
  const bubbleH = landscape ? 0 : L.isTablet ? L.s(186) : 128;
  const cardTop = insets.top + (L.isTablet ? L.s(10) : 6) + topH + (L.isTablet ? L.s(36) : 14);
  const innerW = L.width - insets.left - insets.right - L.gutter * 2;
  const railW = landscape ? Math.min(L.s(340), innerW * 0.32) : 0;
  const cardW = landscape ? innerW - railW - L.s(24) : innerW;
  const availH = L.height - cardTop - bubbleH - (L.isTablet ? trayH + L.s(14) : phoneTrayH) - bottomPad;
  const cardH = Math.max(220, availH);
  // The goal card sits in the canvas's top-right corner on portrait iPads (landscape: side rail,
  // phones: beside the bunny's line). The drawing is fitted by its own outline and always centred
  // horizontally; if it would run under the goal card it shrinks only as far as needed and sits
  // lower in the canvas, below the card, never sideways.
  const goalInCanvas = L.isTablet && !landscape;
  const goalW = L.isTablet ? L.s(150) : 76;
  const goalInset = L.isTablet ? L.s(22) : 12;
  const goalH = goalW + (L.isTablet ? L.s(50) : 40);
  const drawPad = L.isTablet ? L.s(18) : 10;
  const gap = L.isTablet ? L.s(10) : 6;
  const fitS = Math.min((cardW - drawPad * 2) / outline.w, (cardH - drawPad * 2) / outline.h);
  let k = fitS;
  let cy = cardH / 2;
  if (goalInCanvas) {
    const goalLeft = cardW - goalInset - goalW;
    const goalBottom = goalInset + goalH;
    // Centred and narrow enough to pass beside the card…
    const besideS = (2 * (goalLeft - gap - cardW / 2)) / outline.w;
    // …or centred horizontally in the space below the card.
    const belowS = (cardH - drawPad - goalBottom - gap) / outline.h;
    if (besideS >= fitS) k = fitS;
    else if (besideS >= belowS) k = besideS;
    else {
      k = Math.min(fitS, belowS);
      cy = (goalBottom + gap + cardH - drawPad) / 2;
    }
  }
  const drawSide = Math.floor(1000 * k);
  const drawLeft = cardW / 2 - (outline.x + outline.w / 2) * k;
  const drawTop = cy - (outline.y + outline.h / 2) * k;

  const next = () => {
    earnStars(lesson.id, 'steps');
    if (!last) {
      setStep(step + 1);
      setReplay(0);
      return;
    }
    stop();
    if (mode === 'paper') router.push(`/snap/${lesson.id}`);
    else router.push(`/alive/${lesson.id}?source=screen`);
  };
  const back = () => {
    if (step === 0) return;
    stop();
    setStep(step - 1);
    setReplay(0);
  };
  nextRef.current = next;
  const pickTool = (x: TrayTool) => {
    if (x === 'paper') return setMode('paper');
    setMode('screen');
    setTool(x);
  };
  const doneLabel = last ? t(mode === 'paper' ? 'lesson.snap' : 'lesson.ready') : t('lesson.didIt');

  const top = (
    <View style={[styles.top, { height: topH, gap: L.isTablet ? L.s(16) : 8 }]}>
      <RoundButton label={t('lesson.exit')} size={topH} onPress={() => router.dismissTo(`/theme/${lesson.theme}`)} testID="exit">
        <Icon name="close" size={L.isTablet ? 26 : 22} />
      </RoundButton>
      <View style={styles.progress}>
        <StepDots count={total} current={step} onPick={(i) => { setStep(i); setReplay(0); }} />
        <Txt variant="label" color="cocoaSoft" numberOfLines={1} fit style={{ fontSize: L.isTablet ? L.s(20) : 16 }}>
          {t('lesson.stepTitle', { n: step + 1, total, title: t(lesson.titleKey) })}
        </Txt>
      </View>
      <RoundButton label={t('lesson.replay')} size={topH} onPress={() => setReplay((r) => r + 1)} testID="replay">
        <Icon name="replay" size={L.isTablet ? 26 : 22} />
      </RoundButton>
      <RoundButton label={t('lesson.hearAgain')} size={topH} onPress={speak} testID="hear-again">
        <Icon name="speaker" size={L.isTablet ? 26 : 22} />
      </RoundButton>
    </View>
  );

  const goalCard = (
    <Card radius={L.isTablet ? 24 : 16} style={[styles.goal, { width: goalW, padding: L.isTablet ? 10 : 7 }, goalInCanvas && { position: 'absolute', right: goalInset, top: goalInset }]}
      accessibilityLabel={t('lesson.goal')} accessible>
      <View style={[styles.goalWell, { height: goalW - (L.isTablet ? 0 : 6), borderRadius: L.isTablet ? 16 : 10 }]}>
        <GoalImage source={goalArt(lesson.id)} width={goalW * 0.84} height={goalW * 0.9} />
      </View>
      <Txt variant="label" color="cocoaSoft" align="center" style={{ marginTop: 6, fontSize: L.isTablet ? L.s(16) : 15 }} numberOfLines={1} fit>
        {t('lesson.goal')}
      </Txt>
    </Card>
  );

  const canvas = (
    <Card radius={L.isTablet ? L.s(40) : 30} style={{ width: cardW, height: cardH }}>
      <View style={[StyleSheet.absoluteFill, { borderRadius: L.isTablet ? L.s(40) : 30, overflow: 'hidden' }]}>
        <DotPaper width={cardW} height={cardH} style={StyleSheet.absoluteFill} />
        <View style={{ position: 'absolute', left: drawLeft, top: drawTop, width: drawSide, height: drawSide }} accessibilityLabel={t('a11y.canvas')}>
          <StrokeReveal lesson={lesson} step={step} size={drawSide} replayToken={replay} faint={onScreen && session.strokes.length > 0}
            done={traced} onRevealDone={() => setRevealed(true)} />
          {onScreen && (
            <View style={StyleSheet.absoluteFill}>
              <DrawingPad size={drawSide} strokes={session.strokes} styles={session.styles} style={{ tool, color: colour }}
                onStroke={session.addStroke} onDrawingChange={setDrawing} />
            </View>
          )}
        </View>
      </View>
      {goalInCanvas && goalCard}
    </Card>
  );

  const line = (
    <SpeechBubble tail="bottomLeft" style={{ flexShrink: 1 }}>
      <Animated.View key={step} entering={FadeIn.duration(220)}>
        <Txt variant="subheading" style={{ fontSize: L.isTablet ? L.s(24) : 18, lineHeight: L.isTablet ? L.s(29) : 22 }} numberOfLines={4}>
          {t(sayKey ?? '')}
        </Txt>
      </Animated.View>
    </SpeechBubble>
  );
  const bunny = <Mascot pose={traced ? 'cheer' : 'point'} eventKey={`${step}-${traced}`} frozen={drawing} size={L.isTablet ? L.s(200) : 108} />;
  const colours = onScreen && tool !== 'eraser' ? <PencilColours color={colour} onColor={setColour} /> : null;
  const big = L.isTablet ? L.s(76) : 64;
  const backBtn = (
    <RoundButton label={t('lesson.back')} size={L.isTablet ? L.s(68) : 58} onPress={back} disabled={step === 0} testID="step-back">
      <Icon name="back" size={26} />
    </RoundButton>
  );
  // Last step: the text button (it starts the camera or brings the drawing to life). Other steps:
  // on paper a big round arrow that pulses once the guide has drawn itself; on screen the step
  // moves on by itself when traced, with a small quiet arrow as a fallback.
  const done = last ? (
    <Animated.View style={[L.isTablet ? { marginLeft: L.s(10), flexShrink: 1 } : { flex: 1 }, pulseStyle]}>
      <Button label={doneLabel} onPress={next} testID="step-next" />
    </Animated.View>
  ) : onScreen ? (
    <RoundButton label={t('lesson.next')} size={L.isTablet ? L.s(56) : 50} onPress={next} testID="step-next">
      <Icon name="next" size={22} color="cocoaSoft" />
    </RoundButton>
  ) : (
    <Animated.View style={pulseStyle}>
      <RoundButton label={t('lesson.next')} size={big} bg={colors.coral} onPress={next} testID="step-next">
        <Icon name="next" size={big * 0.42} color="white" strokeWidth={3.4} />
      </RoundButton>
    </Animated.View>
  );
  const undo = onScreen ? (
    <RoundButton label={t('lesson.undo')} size={L.isTablet ? L.s(68) : 58} bg="#FFF3D6" onPress={session.undo} onLongPress={session.clear}
      disabled={session.strokes.length === 0} testID="undo">
      <Icon name="undo" size={26} />
    </RoundButton>
  ) : null;

  return (
    <View style={styles.screen}>
      <ScreenBackground name="lesson" />
      <View style={{ paddingTop: insets.top + (L.isTablet ? L.s(10) : 6), paddingHorizontal: insets.left + L.gutter }}>
        {top}
      </View>

      <View style={{ position: 'absolute', top: cardTop, left: insets.left + L.gutter, flexDirection: 'row', gap: L.s(24) }}>
        {canvas}
        {landscape && (
          <View style={[styles.rail, { width: railW, height: cardH }]}>
            <View style={{ alignSelf: 'flex-end' }}>{goalCard}</View>
            {line}
            {colours}
            {bunny}
          </View>
        )}
      </View>

      {!landscape && (
        <View style={[styles.lineRow, { top: cardTop + cardH + (L.isTablet ? L.s(28) : 10), left: insets.left + L.gutter, right: insets.right + L.gutter, minHeight: bubbleH - (L.isTablet ? L.s(28) : 10) }]}>
          <View style={{ width: L.isTablet ? L.s(130) : 70 }} />
          <View style={{ flex: 1, gap: 8, alignItems: L.isTablet ? 'flex-start' : 'stretch', flexDirection: L.isTablet ? 'row' : 'column' }}>
            {L.isTablet ? (
              <View style={{ width: L.s(340) }}>{line}</View>
            ) : (
              <View style={styles.phoneLine}>
                <View style={{ flex: 1 }}>{line}</View>
                {goalCard}
              </View>
            )}
            {colours && L.isTablet && <View style={{ marginLeft: L.s(20), marginTop: L.s(10) }}>{colours}</View>}
          </View>
        </View>
      )}
      {!landscape && (
        <View style={{ position: 'absolute', left: insets.left + (L.isTablet ? L.s(18) : 2), top: cardTop + cardH + (L.isTablet ? 0 : 4) }} pointerEvents="none">
          {bunny}
        </View>
      )}

      {L.isTablet ? (
        <Card radius={L.s(36)} style={[styles.tray, { height: trayH, left: insets.left + L.gutter, right: insets.right + L.gutter, bottom: bottomPad, paddingHorizontal: L.s(18) }]}>
          <ToolSlots tool={trayTool} onTool={pickTool} />
          <View style={{ flex: 1 }} />
          {undo}
          {backBtn}
          {done}
        </Card>
      ) : (
        <View style={{ position: 'absolute', left: L.gutter, right: L.gutter, bottom: bottomPad, gap: 12 }}>
          <Card radius={26} style={styles.phoneTools}>
            <ToolSlots tool={trayTool} onTool={pickTool} />
          </Card>
          <View style={styles.phoneButtons}>
            {backBtn}
            {undo}
            {/* Phones: the pencil colours sit here, clear of the tray (only while drawing on screen). */}
            {onScreen && tool !== 'eraser' && <PencilColours compact color={colour} onColor={setColour} />}
            {!last && <View style={{ flex: 1 }} />}
            {done}
          </View>
        </View>
      )}
      {finishOpen && (
        <FinishCard
          onGo={() => {
            setFinishOpen(false);
            setFinishDismissed(true);
            next();
          }}
          onMore={() => {
            stop();
            setFinishOpen(false);
            setFinishDismissed(true);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  top: { flexDirection: 'row', alignItems: 'center' },
  progress: { flex: 1, alignItems: 'center', gap: 8, minWidth: 0 },
  goal: { paddingBottom: 8, transform: [{ rotate: '3deg' }] },
  phoneLine: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  goalWell: { backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
  rail: { justifyContent: 'center', gap: 16 },
  lineRow: { position: 'absolute', flexDirection: 'row', alignItems: 'flex-start' },
  tray: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 6 },
  phoneTools: { height: 78, alignItems: 'center', justifyContent: 'center' },
  phoneButtons: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
