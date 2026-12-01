import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation, Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming, ZoomIn,
} from 'react-native-reanimated';

import { say } from '../../audio/narration';
import { sfx } from '../../audio/sfx';
import { Confetti } from '../../engine/alive/Confetti';
import { useLayout } from '../../design/layout';
import { Button, Card, Txt } from '../../design/primitives';
import { Mascot } from '../mascot/Mascot';

/**
 * The last step was traced: the bunny cheers, confetti falls and one big button brings the
 * drawing to life (the child no longer has to find "It's ready!" on their own). "Keep drawing"
 * closes the card for a child who wants to add more. Reduce Motion: no confetti or pulse.
 */
export function FinishCard({ onGo, onMore }: { onGo: () => void; onMore: () => void }) {
  const { t, i18n } = useTranslation();
  const L = useLayout();
  const reduce = useReducedMotion();
  const pulse = useSharedValue(1);

  useEffect(() => {
    sfx('happy');
    say(['lesson.finish'], i18n.language);
    if (!reduce) pulse.value = withRepeat(withTiming(1.06, { duration: 700, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(pulse);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  const w = Math.min(L.width - L.gutter * 2, L.isTablet ? L.s(520) : 360);
  return (
    <Animated.View entering={FadeIn.duration(200)} style={[StyleSheet.absoluteFill, styles.backdrop]} accessibilityViewIsModal>
      {!reduce && <Confetti trigger={1} width={L.width} height={L.height} />}
      <Animated.View entering={reduce ? FadeIn.duration(200) : ZoomIn.springify().damping(13)}>
        <Card radius={L.isTablet ? L.s(40) : 30} style={[styles.card, { width: w, padding: L.isTablet ? L.s(32) : 22, gap: L.isTablet ? L.s(14) : 10 }]}>
          <Mascot pose="cheer" size={L.isTablet ? L.s(190) : 140} />
          <Txt variant="title" align="center" numberOfLines={2} fit style={{ alignSelf: 'stretch' }}>{t('lesson.finishTitle')}</Txt>
          <Txt variant="subheading" color="cocoaSoft" align="center" numberOfLines={3}>{t('lesson.finishLine')}</Txt>
          <Animated.View style={[{ alignSelf: 'stretch', marginTop: L.isTablet ? L.s(10) : 6 }, pulseStyle]}>
            <Button label={t('lesson.finishGo')} onPress={onGo} testID="finish-go" size={L.isTablet ? 'lg' : 'md'} />
          </Animated.View>
          <Button kind="secondary" label={t('lesson.finishMore')} onPress={onMore} testID="finish-more" style={{ alignSelf: 'stretch' }}
            size={L.isTablet ? 'lg' : 'md'} />
        </Card>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: 'rgba(255,246,228,0.82)', alignItems: 'center', justifyContent: 'center', zIndex: 50 },
  card: { alignItems: 'center' },
});
