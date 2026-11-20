import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { say, stop } from '@/audio/narration';
import { lessonById } from '@/content/catalogue';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { BigButton, ProgressDots, RoundButton, Sheet, SpeechBubble, Txt } from '@/design/primitives';
import { colors, radii, space, touch } from '@/design/tokens';
import { DrawingPad } from '@/engine/draw/DrawingPad';
import { StrokeReveal } from '@/engine/lesson/StrokeReveal';
import { ModeToggle } from '@/features/lesson/ModeToggle';
import { useSession } from '@/features/lesson/session';
import { Mascot } from '@/features/mascot/Mascot';
import { isUnlocked, useEntitlements } from '@/store/entitlements';
import { useApp } from '@/store/useApp';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = lessonById(id ?? '');
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const owned = useEntitlements((s) => s.owned);
  const mode = useApp((s) => s.drawMode);
  const setMode = useApp((s) => s.setDrawMode);
  const session = useSession();
  const [step, setStep] = useState(0);
  const [replay, setReplay] = useState(0);
  const [drawing, setDrawing] = useState(false);

  const locked = !lesson || !isUnlocked(lesson, owned);
  useEffect(() => {
    if (lesson && locked) router.replace(`/theme/${lesson.theme}`);
  }, [lesson, locked]);
  useEffect(() => {
    if (lesson) session.start(lesson.id);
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

  // Layout: the square paper canvas is the hero; the bunny and the spoken line sit beside it
  // (landscape) or above it (portrait), never on top of it.
  const topH = touch.child;
  const bottomH = touch.child + space.md;
  const sideRail = L.isTablet && L.isLandscape;
  const railW = sideRail ? Math.min(320, L.width * 0.27) : 0;
  const bubbleRowH = sideRail ? 0 : L.isTablet ? 170 : 110;
  const progressH = L.isTablet ? 0 : 52;
  const availH = L.height - insets.top - insets.bottom - topH - bottomH - bubbleRowH - progressH - space.lg * 3;
  const availW = L.width - insets.left - insets.right - L.gutter * 2 - (sideRail ? railW + space.lg : 0);
  const canvas = Math.floor(Math.max(240, Math.min(availH, availW)));

  const next = () => {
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
    if (step > 0) {
      setStep(step - 1);
      setReplay(0);
    } else router.back();
  };

  const progress = (
    <View style={styles.progress}>
      <Txt variant="label" color="inkSoft">{t('lesson.stepOf', { n: step + 1, total })}</Txt>
      <ProgressDots count={total} current={step} />
    </View>
  );

  const bubble = (
    <SpeechBubble tail={sideRail ? 'bottom' : 'left'} maxWidth={sideRail ? railW : L.width}>
      <View style={styles.bubbleRow}>
        <Txt variant={L.isTablet ? 'heading' : 'label'} style={{ flex: 1 }} numberOfLines={3}>
          {t(sayKey ?? '')}
        </Txt>
        <RoundButton label={t('lesson.hearAgain')} size={56} color="sunSoft" onPress={speak} testID="hear-again" style={{ marginLeft: space.sm }}>
          <Icon name="speaker" size={30} />
        </RoundButton>
      </View>
    </SpeechBubble>
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.sm, paddingHorizontal: insets.left + L.gutter }]}>
      <View style={[styles.top, { height: topH }]}>
        <RoundButton label={t('lesson.exit')} onPress={() => router.dismissTo(`/theme/${lesson.theme}`)} testID="exit">
          <Icon name="home" size={38} />
        </RoundButton>
        {L.isTablet && progress}
        <ModeToggle mode={mode} onChange={setMode} />
      </View>
      {!L.isTablet && <View style={{ marginTop: space.sm }}>{progress}</View>}

      {!sideRail && (
        <View style={[styles.bubbleBand, { height: bubbleRowH }]}>
          <Mascot pose="point" eventKey={step} frozen={drawing} size={L.isTablet ? bubbleRowH : 84} />
          <View style={{ flex: 1, marginLeft: space.sm }}>{bubble}</View>
        </View>
      )}

      <View style={[styles.middle, { gap: space.lg }]}>
        {sideRail && (
          <View style={[styles.rail, { width: railW }]}>
            {bubble}
            <Mascot pose="point" eventKey={step} size={Math.min(260, canvas * 0.45)} frozen={drawing} />
          </View>
        )}
        <Sheet style={{ width: canvas, height: canvas, borderRadius: radii.lg, overflow: 'visible' }} seed={7}>
          <View style={StyleSheet.absoluteFill} accessibilityLabel={t('a11y.canvas')}>
            <StrokeReveal lesson={lesson} step={step} size={canvas} replayToken={replay} faint={mode === 'screen'} />
          </View>
          {mode === 'screen' && (
            <View style={StyleSheet.absoluteFill}>
              <DrawingPad size={canvas} strokes={session.strokes} onStroke={session.addStroke} onDrawingChange={setDrawing} />
            </View>
          )}
          {mode === 'screen' && session.strokes.length > 0 && (
            <View style={styles.inkTools}>
              <RoundButton label={t('lesson.undo')} size={64} onPress={session.undo} testID="undo">
                <Icon name="undo" size={32} />
              </RoundButton>
              <RoundButton label={t('lesson.clear')} size={64} onPress={session.clear} testID="clear">
                <Icon name="close" size={30} />
              </RoundButton>
            </View>
          )}
        </Sheet>
      </View>

      <View style={[styles.bottom, { height: bottomH }]}>
        <BigButton label={t('lesson.back')} color="line" icon={<Icon name="back" size={34} />} onPress={back} testID="step-back" />
        <RoundButton label={t('lesson.replay')} onPress={() => setReplay((r) => r + 1)} testID="replay">
          <Icon name="replay" size={40} />
        </RoundButton>
        <BigButton
          label={last ? t(mode === 'paper' ? 'lesson.snap' : 'lesson.ready') : t('lesson.next')}
          color={last ? 'coral' : 'sun'}
          textColor={last ? 'paper' : 'ink'}
          icon={<Icon name={last ? (mode === 'paper' ? 'camera' : 'sparkles') : 'next'} size={34} color={last ? 'paper' : 'ink'} />}
          iconAfter
          onPress={next}
          testID="step-next"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progress: { alignItems: 'center', gap: space.xs },
  bubbleBand: { flexDirection: 'row', alignItems: 'center', marginTop: space.md },
  bubbleRow: { flexDirection: 'row', alignItems: 'center' },
  middle: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  rail: { alignItems: 'center', justifyContent: 'center', gap: space.md },
  inkTools: { position: 'absolute', right: -space.md, top: space.md, gap: space.sm },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: space.md },
});
