import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sfx } from '@/audio/sfx';
import { lessonById } from '@/content/catalogue';
import { Art, type ArtName } from '@/design/art';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { calmEnter } from '@/design/motion';
import { Button, Clay, RoundButton, SpeechBubble, Txt } from '@/design/primitives';
import { colors, space } from '@/design/tokens';
import { liftPhoto, MIN_CONFIDENCE, qaPhoto } from '@/engine/alive/lift';
import { useSession } from '@/features/lesson/session';
import { Mascot } from '@/features/mascot/Mascot';
import { CornerGuides } from '@/features/snap/CornerGuides';
import { ShutterRing } from '@/features/snap/ShutterRing';
import { useApp } from '@/store/useApp';

/** A small white chip with a 3D icon (privacy note, photo tips). */
function Chip({ art, icon, label }: { art?: ArtName; icon?: React.ReactNode; label: string }) {
  return (
    <Clay level="chip" radius={24} style={styles.chip} accessible accessibilityLabel={label}>
      {art ? <Art name={art} size={32} /> : icon}
      <Txt variant="label" numberOfLines={2} style={{ flexShrink: 1 }}>{label}</Txt>
    </Clay>
  );
}

type Phase = 'ready' | 'counting' | 'thinking' | 'found' | 'retry' | 'noCamera';

export default function SnapScreen() {
  const { id, granted } = useLocalSearchParams<{ id: string; granted?: string }>();
  const lesson = lessonById(id ?? '');
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraAsked = useApp((s) => s.cameraAsked);
  const setCameraAsked = useApp((s) => s.setCameraAsked);
  const setDrawMode = useApp((s) => s.setDrawMode);
  const session = useSession();
  const camera = useRef<CameraView>(null);
  const [phase, setPhase] = useState<Phase>('ready');
  const [count, setCount] = useState<number | null>(null);
  const fill = useSharedValue(0);
  const fakeCamera = qaPhoto();

  // The system camera prompt only ever appears straight after the grown-ups gate.
  useEffect(() => {
    if (!permission || fakeCamera) return;
    if (permission.granted) return;
    if (permission.canAskAgain && !cameraAsked) {
      if (granted === '1') {
        setCameraAsked();
        requestPermission();
      } else {
        router.replace(`/gate?next=camera&lesson=${id}`);
      }
    } else {
      setPhase('noCamera');
    }
  }, [permission, granted, cameraAsked, id, requestPermission, setCameraAsked, fakeCamera]);

  if (!lesson) return null;
  const failures = session.failedSnaps;
  const frameW = Math.min(L.width - L.gutter * 2 - (L.isTablet ? 260 : 0), (L.height - insets.top - insets.bottom - 220) * 0.75);
  const frameH = frameW / 0.75;

  const drawOnScreen = () => {
    setDrawMode('screen');
    router.replace(`/lesson/${lesson.id}`);
  };

  const shoot = async () => {
    if (phase !== 'ready' && phase !== 'retry') return;
    setPhase('counting');
    fill.value = 0;
    fill.value = withTiming(1, { duration: 2100, easing: Easing.linear });
    for (const n of [3, 2, 1]) {
      setCount(n);
      sfx('tap', 0.4);
      await new Promise((r) => setTimeout(r, 700));
    }
    setCount(null);
    sfx('shutter');
    let uri = fakeCamera;
    if (!uri) {
      const pic = await camera.current?.takePictureAsync({ quality: 0.85, shutterSound: false }).catch(() => null);
      uri = pic?.uri ?? null;
    }
    setPhase('thinking');
    const lift = uri ? await liftPhoto(uri) : null;
    fill.value = 0;
    if (lift && lift.confidence >= MIN_CONFIDENCE) {
      session.setPhoto(uri);
      session.setLift(lift, 'paper');
      setPhase('found');
      setTimeout(() => router.replace(`/alive/${lesson.id}?source=paper`), 700);
    } else {
      session.snapFailed();
      setPhase('retry');
    }
  };

  const showCamera = !!permission?.granted && !fakeCamera && phase !== 'noCamera';
  const line =
    phase === 'thinking' ? t('snap.thinking')
    : phase === 'found' ? t('snap.found')
    : phase === 'retry' ? t('snap.retry')
    : phase === 'counting' ? t('snap.hold')
    : phase === 'noCamera' ? t('snap.noCamera')
    : t('snap.show');

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.sm }]}>
      {showCamera ? (
        <CameraView ref={camera} style={StyleSheet.absoluteFill} facing="back" animateShutter={false} />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.cocoa }]} />
      )}
      <View style={[styles.top, { paddingHorizontal: L.gutter }]}>
        <RoundButton label={t('lesson.back')} size={L.isTablet ? 64 : 52} onPress={() => router.back()} testID="snap-back">
          <Icon name="back" size={26} />
        </RoundButton>
        <Chip icon={<Icon name="shield" size={26} color="mint" />} label={t('snap.private')} />
        <View style={{ width: L.isTablet ? 64 : 52 }} />
      </View>

      <View style={styles.middle}>
        <View style={{ width: frameW, height: frameH }}>
          <CornerGuides width={frameW} height={frameH} found={phase === 'found'} />
        </View>
        {L.isTablet && (
          <View style={styles.helper}>
            <SpeechBubble tail="bottomLeft">
              <Txt variant="subheading">{line}</Txt>
            </SpeechBubble>
            <Mascot pose={phase === 'thinking' ? 'think' : phase === 'found' ? 'cheer' : 'point'} size={200} />
          </View>
        )}
      </View>

      {!L.isTablet && (
        <View style={styles.phoneLine}>
          <SpeechBubble tail="none" style={{ maxWidth: L.width - 40 }}>
            <Txt variant="subheading">{line}</Txt>
          </SpeechBubble>
        </View>
      )}

      {phase === 'retry' && (
        <Animated.View entering={calmEnter} style={styles.tips}>
          <Chip art="bolt" label={t('snap.tipLight')} />
          <Chip art="pencil" label={t('snap.tipFlat')} />
          <Chip art="camera" label={t('snap.tipFill')} />
        </Animated.View>
      )}

      <View style={styles.bottom}>
        {phase === 'noCamera' || (phase === 'retry' && failures >= 2) ? (
          <Button label={t('snap.onScreen')} art="pencil" onPress={drawOnScreen} testID="draw-on-screen" />
        ) : (
          <ShutterRing label={t('snap.shutter')} count={count} fill={fill} disabled={phase === 'counting' || phase === 'thinking' || phase === 'found'} onPress={shoot} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cocoa },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingHorizontal: 16, paddingVertical: 6, maxWidth: 360 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  middle: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.lg },
  helper: { alignItems: 'center', width: 260, gap: 12 },
  phoneLine: { alignItems: 'center', marginBottom: space.sm },
  tips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm, paddingHorizontal: space.md, marginBottom: space.md },
  bottom: { alignItems: 'center', minHeight: 140, justifyContent: 'center' },
});
