import { Image } from 'expo-image';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useLayout } from '../../design/layout';
import { colors } from '../../design/tokens';
import { CANVAS, PARTS, type SplashPart } from './parts';

const BACKDROP = require('../../../assets/brand/splash-backdrop.png');
const EMBLEM = require('../../../assets/brand/splash-emblem.png');
const WORD = require('../../../assets/brand/splash-word.png');
/** The native splash shows the art aspect-fit in a 280 x 280 box at the screen centre. */
const BOX = 280;
/** The bunny's centre on the art canvas (where she squashes and the rays meet). */
const EMBLEM_CY = 547 / CANVAS.h;
/** iOS launches on the same sunburst (plugins/withSplashBackdrop); Android's launch is plain honey. */
const BACKDROP_AT_LAUNCH = Platform.OS === 'ios';
/** Images that must be on screen before the native splash may hide: backdrop, bunny, wordmark, parts. */
const IMAGES = 3 + PARTS.length;

/** A crayon, star or sparkle from the ring: crayons and big stars wiggle, small sparkles twinkle. */
function Part({ p, k, index, play, onDisplay }: { p: SplashPart; k: number; index: number; play: boolean; onDisplay: () => void }) {
  const turn = useSharedValue(0);
  const grow = useSharedValue(1);
  const lift = useSharedValue(0);
  useEffect(() => {
    if (!play) return;
    // A wave travels clockwise round the ring, starting as the bunny lands.
    const at = 260 + index * 45;
    if (p.kind === 'twinkle') {
      grow.value = withDelay(at, withSequence(withTiming(1.5, { duration: 160, easing: Easing.out(Easing.quad) }), withSpring(1, { damping: 7, stiffness: 180 })));
      turn.value = withDelay(at, withSequence(withTiming(30, { duration: 220 }), withSpring(0, { damping: 9, stiffness: 140 })));
    } else {
      const side = index % 2 === 0 ? 1 : -1;
      turn.value = withDelay(at, withSequence(
        withTiming(-14 * side, { duration: 110 }), withTiming(12 * side, { duration: 140 }),
        withTiming(-7 * side, { duration: 120 }), withSpring(0, { damping: 8, stiffness: 160 }),
      ));
      grow.value = withDelay(at, withSequence(withTiming(1.14, { duration: 130 }), withSpring(1, { damping: 8, stiffness: 200 })));
      lift.value = withDelay(at, withSequence(withTiming(-10, { duration: 130, easing: Easing.out(Easing.quad) }), withSpring(0, { damping: 8, stiffness: 200 })));
    }
  }, [play, index, p.kind, turn, grow, lift]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: lift.value }, { scale: grow.value }, { rotate: `${turn.value}deg` }],
  }));
  return (
    <Animated.View style={[styles.layer, { left: p.x * k, top: p.y * k, width: p.w * k, height: p.h * k }, style]}>
      <Image source={p.src} style={StyleSheet.absoluteFill} contentFit="fill" transition={0} onDisplay={onDisplay} />
    </Animated.View>
  );
}

/**
 * Picks up where the still native splash leaves off: it starts on exactly the same frame (the same
 * sunburst behind the same art), then the bunny hops, a wiggle runs round the crayons and stars,
 * the wordmark pops, and the whole thing lifts away into the home screen (about 1.9 s; a tap skips it).
 * `onReady` fires once every layer is on screen, so the native splash can hide with no blank frame.
 * Reduce Motion: a short hold and a fade.
 */
export function AnimatedSplash({ onDone, onReady }: { onDone: () => void; onReady?: () => void }) {
  const L = useLayout();
  const reduce = useReducedMotion();
  const leaving = useRef(false);
  const shown = useRef(0);
  const [play, setPlay] = useState(false);
  // Once it starts to fade, taps go straight through to the home screen underneath.
  const [passThrough, setPassThrough] = useState(false);
  const glow = useSharedValue(BACKDROP_AT_LAUNCH ? 1 : 0);
  const hop = useSharedValue(0);
  const squash = useSharedValue(1);
  const tilt = useSharedValue(0);
  const pop = useSharedValue(1);
  const zoom = useSharedValue(1);
  const fade = useSharedValue(1);

  const leave = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    setPassThrough(true);
    const done = () => onDone();
    if (reduce) {
      fade.value = withTiming(0, { duration: 250 }, (f) => f && runOnJS(done)());
      return;
    }
    zoom.value = withTiming(1.18, { duration: 340, easing: Easing.in(Easing.quad) });
    fade.value = withTiming(0, { duration: 340, easing: Easing.in(Easing.quad) }, (f) => f && runOnJS(done)());
  }, [reduce, onDone, zoom, fade]);

  const displayed = useCallback(() => {
    shown.current += 1;
    if (shown.current === IMAGES) setPlay(true);
  }, []);

  // Never wait long on an image that will not report: start anyway.
  useEffect(() => {
    const t = setTimeout(() => setPlay(true), 700);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!play) return;
    onReady?.();
    if (reduce) {
      const t = setTimeout(leave, 450);
      return () => clearTimeout(t);
    }
    glow.value = withTiming(1, { duration: 380, easing: Easing.out(Easing.quad) });
    hop.value = withDelay(120, withSequence(
      withTiming(-22, { duration: 210, easing: Easing.out(Easing.quad) }),
      withSpring(0, { damping: 9, stiffness: 220, mass: 0.7 }),
    ));
    squash.value = withSequence(
      withTiming(0.94, { duration: 140 }),
      withTiming(1.05, { duration: 210 }),
      withSpring(1, { damping: 10, stiffness: 240 }),
    );
    tilt.value = withDelay(330, withSequence(
      withTiming(-4, { duration: 120 }), withTiming(4, { duration: 160 }), withSpring(0, { damping: 10, stiffness: 200 }),
    ));
    pop.value = withDelay(820, withSequence(withSpring(1.12, { damping: 8, stiffness: 320 }), withSpring(1, { damping: 12, stiffness: 220 })));
    const t = setTimeout(leave, 1600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);

  // The same box and aspect-fit as the native splash, so the first frame matches exactly.
  const artH = BOX;
  const artW = (BOX * CANVAS.w) / CANVAS.h;
  const k = artH / CANVAS.h;
  const cx = L.width / 2;
  const cy = L.height / 2;

  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));
  const emblemStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: hop.value },
      // Squash about the bunny's feet (bottom of the emblem area).
      { translateY: (artH * EMBLEM_CY * (1 - squash.value)) },
      { scaleY: squash.value },
      { scaleX: 2 - squash.value },
      { rotate: `${tilt.value}deg` },
    ],
  }));
  const wordStyle = useAnimatedStyle(() => ({ transform: [{ translateY: artH * 0.4 }, { scale: pop.value }, { translateY: -artH * 0.4 }] }));
  const allStyle = useAnimatedStyle(() => ({ opacity: fade.value, transform: [{ scale: zoom.value }] }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.screen, allStyle]} testID={passThrough ? undefined : 'splash-overlay'} pointerEvents={passThrough ? 'none' : 'box-only'}>
      <Pressable style={StyleSheet.absoluteFill} onPress={leave} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Animated.View style={[StyleSheet.absoluteFill, glowStyle]}>
          <Image source={BACKDROP} style={StyleSheet.absoluteFill} contentFit="cover" transition={0} onDisplay={displayed} />
        </Animated.View>
        <View style={[styles.box, { left: cx - artW / 2, top: cy - artH / 2, width: artW, height: artH }]}>
          {PARTS.map((p, i) => (
            <Part key={i} p={p} k={k} index={i} play={play && !reduce} onDisplay={displayed} />
          ))}
          <Animated.View style={[styles.layer, { width: artW, height: artH }, emblemStyle]}>
            <Image source={EMBLEM} style={StyleSheet.absoluteFill} contentFit="contain" transition={0} onDisplay={displayed} />
          </Animated.View>
          <Animated.View style={[styles.layer, { width: artW, height: artH }, wordStyle]}>
            <Image source={WORD} style={StyleSheet.absoluteFill} contentFit="contain" transition={0} onDisplay={displayed} />
          </Animated.View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.honey, zIndex: 100 },
  box: { position: 'absolute' },
  layer: { position: 'absolute' },
});
