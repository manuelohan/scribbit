import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { say, stop } from '@/audio/narration';
import { goalArt, lessonById } from '@/content/catalogue';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { DotPaper, ScreenBackground } from '@/design/paper';
import { Button, Card, RoundButton, SpeechBubble, StepDots, Txt } from '@/design/primitives';
import { colors } from '@/design/tokens';
import { DrawingPad } from '@/engine/draw/DrawingPad';
import { PENCIL_COLOURS, type InkTool } from '@/engine/draw/ink';
import { StrokeReveal } from '@/engine/lesson/StrokeReveal';
import { GoalImage } from '@/features/home/GoalImage';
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

  const locked = !lesson || !isUnlocked(lesson, owned);
  useEffect(() => {
    if (lesson && locked) router.replace(`/theme/${lesson.theme}`);
  }, [lesson, locked]);
  useEffect(() => {
    if (lesson) session.start(lesson.id, useApp.getState().stars[lesson.id] ?? 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.id]);

  const sayKey = lesson?.steps[step]?.sayKey;
  const speak = useCallback(() => {
    if (sayKey) say([sayKey], i18n.language);
  }, [sayKey, i18n.language]);
  useEffect(() => {
    // The lesson opens with its name ("Sleepy Fox!"), then the first step.
    if (step === 0 && lesson && sayKey) say([lesson.titleKey, sayKey], i18n.language);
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
  const bubbleH = landscape ? 0 : L.isTablet ? L.s(186) : onScreen ? 150 : 104;
  const cardTop = insets.top + (L.isTablet ? L.s(10) : 6) + topH + (L.isTablet ? L.s(36) : 14);
  const innerW = L.width - insets.left - insets.right - L.gutter * 2;
  const railW = landscape ? Math.min(L.s(340), innerW * 0.32) : 0;
  const cardW = landscape ? innerW - railW - L.s(24) : innerW;
  const availH = L.height - cardTop - bubbleH - (L.isTablet ? trayH + L.s(14) : phoneTrayH) - bottomPad;
  const cardH = Math.max(220, availH);
  const drawSide = Math.floor(Math.min(cardW, cardH));
  const goalW = L.isTablet ? L.s(150) : 92;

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

  const canvas = (
    <Card radius={L.isTablet ? L.s(40) : 30} style={{ width: cardW, height: cardH }}>
      <View style={[StyleSheet.absoluteFill, { borderRadius: L.isTablet ? L.s(40) : 30, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }]}>
        <DotPaper width={cardW} height={cardH} style={StyleSheet.absoluteFill} />
        <View style={{ width: drawSide, height: drawSide }} accessibilityLabel={t('a11y.canvas')}>
          <StrokeReveal lesson={lesson} step={step} size={drawSide} replayToken={replay} faint={onScreen && session.strokes.length > 0} />
          {onScreen && (
            <View style={StyleSheet.absoluteFill}>
              <DrawingPad size={drawSide} strokes={session.strokes} styles={session.styles} style={{ tool, color: colour }}
                onStroke={session.addStroke} onDrawingChange={setDrawing} />
            </View>
          )}
        </View>
      </View>
      <Card radius={L.isTablet ? 24 : 18} style={[styles.goal, { width: goalW, right: L.isTablet ? L.s(22) : 12, top: L.isTablet ? L.s(22) : 12 }]} accessibilityLabel={t('lesson.goal')} accessible>
        <View style={[styles.goalWell, { height: goalW, borderRadius: L.isTablet ? 16 : 12 }]}>
          <GoalImage source={goalArt(lesson.id)} width={goalW * 0.84} height={goalW * 0.9} />
        </View>
        <Txt variant="label" color="cocoaSoft" align="center" style={{ marginTop: 6, fontSize: L.isTablet ? L.s(16) : 15 }} numberOfLines={1} fit>
          {t('lesson.goal')}
        </Txt>
      </Card>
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
  const bunny = <Mascot pose="point" frozen={drawing} size={L.isTablet ? L.s(200) : 108} />;
  const colours = onScreen && tool !== 'eraser' ? <PencilColours color={colour} onColor={setColour} /> : null;
  const done = (
    <Button label={doneLabel} onPress={next} testID="step-next" style={L.isTablet ? { marginLeft: L.s(10), flexShrink: 1 } : { flex: 1 }} />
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
            <View style={L.isTablet ? { width: L.s(340) } : undefined}>{line}</View>
            {colours && <View style={L.isTablet ? { marginLeft: L.s(20), marginTop: L.s(10) } : { alignSelf: 'flex-start' }}>{colours}</View>}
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
          {done}
        </Card>
      ) : (
        <View style={{ position: 'absolute', left: L.gutter, right: L.gutter, bottom: bottomPad, gap: 12 }}>
          <Card radius={26} style={styles.phoneTools}>
            <ToolSlots tool={trayTool} onTool={pickTool} />
          </Card>
          <View style={styles.phoneButtons}>
            {undo}
            {done}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  top: { flexDirection: 'row', alignItems: 'center' },
  progress: { flex: 1, alignItems: 'center', gap: 8, minWidth: 0 },
  goal: { position: 'absolute', padding: 10, paddingBottom: 8, transform: [{ rotate: '3deg' }] },
  goalWell: { backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
  rail: { justifyContent: 'center', gap: 16 },
  lineRow: { position: 'absolute', flexDirection: 'row', alignItems: 'flex-start' },
  tray: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 6 },
  phoneTools: { height: 78, alignItems: 'center', justifyContent: 'center' },
  phoneButtons: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
