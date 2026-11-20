import { Canvas, Path } from '@shopify/react-native-skia';
import React, { useMemo, useState } from 'react';
import {
  Pressable, StyleSheet, Text, View,
  type LayoutChangeEvent, type PressableProps, type StyleProp, type TextStyle, type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming,
} from 'react-native-reanimated';

import { useLayout } from './layout';
import { PRESS_SCALE, softTap, springs } from './motion';
import { pencilBubble, pencilRect } from './pencil';
import { colors, radii, shadows, space, touch, type ColorName, type TypeVariant } from './tokens';
import { shapeText } from '../i18n/shape';
import { useTypography } from './typography';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/* ---------- Text ---------- */

type TxtProps = {
  children: React.ReactNode;
  variant?: TypeVariant;
  color?: ColorName;
  align?: 'left' | 'center' | 'right';
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  /** Shrink to fit instead of wrapping (buttons, German compounds). */
  fit?: boolean;
  /** Grown-ups area text follows Dynamic Type; child text does not. */
  scalable?: boolean;
  testID?: string;
};

export function Txt({ children, variant = 'body', color = 'ink', align, style, numberOfLines, fit, scalable = false, testID }: TxtProps) {
  const { text, isJapanese, lang } = useTypography();
  // Plain strings get language-aware line breaking (ja phrases, de soft hyphens outside buttons).
  const content = typeof children === 'string' ? shapeText(children, lang, { hyphenate: !fit }) : children;
  return (
    <Text
      testID={testID}
      allowFontScaling={scalable}
      maxFontSizeMultiplier={scalable ? 1.6 : undefined}
      numberOfLines={fit ? (numberOfLines ?? 1) : numberOfLines}
      adjustsFontSizeToFit={fit}
      minimumFontScale={fit ? 0.6 : undefined}
      lineBreakStrategyIOS={isJapanese ? 'standard' : 'hangul-word'}
      android_hyphenationFrequency={fit ? 'none' : 'normal'}
      textBreakStrategy="highQuality"
      // iOS shrinks fitted text far below minimumFontScale when a lineHeight is set.
      style={[text(variant), fit && { lineHeight: undefined }, { color: colors[color], textAlign: align }, style]}
    >
      {content}
    </Text>
  );
}

/* ---------- Pressable with squash ---------- */

export type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  /** Skip the haptic (e.g. rapid keypad taps already have their own). */
  quiet?: boolean;
};

export function PressableScale({ style, onPressIn, onPressOut, quiet, disabled, ...rest }: PressableScaleProps) {
  const reduce = useReducedMotion();
  const pressed = useSharedValue(0);
  const anim = useAnimatedStyle(() =>
    reduce
      ? { opacity: 1 - pressed.value * 0.3 }
      : { transform: [{ scale: 1 - pressed.value * (1 - PRESS_SCALE) }] },
  );
  return (
    <AnimatedPressable
      accessibilityRole="button"
      disabled={disabled}
      onPressIn={(e) => {
        pressed.value = reduce ? withTiming(1, { duration: 80 }) : withSpring(1, springs.tap);
        if (!quiet) softTap();
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        pressed.value = reduce ? withTiming(0, { duration: 120 }) : withSpring(0, springs.tap);
        onPressOut?.(e);
      }}
      style={[style, anim]}
      {...rest}
    />
  );
}

/* ---------- Pencil outline (the house signature) ---------- */

export function PencilOutline({
  radius = radii.md, color = 'ink', seed = 1, opacity = 0.8, width = 2.4,
}: { radius?: number; color?: ColorName; seed?: number; opacity?: number; width?: number }) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const paths = useMemo(() => {
    if (!size) return null;
    return {
      main: pencilRect(size.w, size.h, radius, seed),
      ghost: pencilRect(size.w, size.h, radius, seed + 7, 1.8, 3.2),
    };
  }, [size, radius, seed]);
  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {paths && (
        <Canvas style={StyleSheet.absoluteFill}>
          <Path path={paths.ghost} style="stroke" strokeWidth={width * 0.5} color={colors[color]} opacity={opacity * 0.35} strokeCap="round" />
          <Path path={paths.main} style="stroke" strokeWidth={width} color={colors[color]} opacity={opacity} strokeCap="round" strokeJoin="round" />
        </Canvas>
      )}
    </View>
  );
}

/* ---------- Surfaces ---------- */

export function liftShadow(level: keyof typeof shadows = 'lift'): ViewStyle {
  const s = shadows[level];
  return {
    shadowColor: colors.shadow,
    shadowOpacity: s.opacity,
    shadowRadius: s.blur,
    shadowOffset: { width: 0, height: s.y },
    elevation: level === 'lift' ? 8 : 3,
  };
}

export function Sheet({ children, style, radius = radii.lg, outline = true, seed = 2 }: {
  children?: React.ReactNode; style?: StyleProp<ViewStyle>; radius?: number; outline?: boolean; seed?: number;
}) {
  return (
    <View style={[{ backgroundColor: colors.paper, borderRadius: radius }, liftShadow('lift'), style]}>
      {children}
      {outline && <PencilOutline radius={radius} seed={seed} opacity={0.55} />}
    </View>
  );
}

/* ---------- Buttons ---------- */

type BigButtonProps = Omit<PressableScaleProps, 'children'> & {
  label: string;
  color?: ColorName;
  textColor?: ColorName;
  icon?: React.ReactNode;
  iconAfter?: boolean;
  size?: 'child' | 'grownup';
  wide?: boolean;
  /** Icon only (the label stays as the accessibility label), for tight phone rows. */
  iconOnly?: boolean;
};

/** The one primary action on a screen. Child size is ≥ 88 pt tall. */
export function BigButton({ label, color = 'sun', textColor = 'ink', icon, iconAfter, size = 'child', wide, iconOnly, style, ...rest }: BigButtonProps) {
  const { scale, isTablet } = useLayout();
  const h = size === 'child' ? touch.child : touch.grownup;
  return (
    <PressableScale
      accessibilityLabel={label}
      style={[
        styles.big,
        {
          minHeight: h,
          minWidth: size === 'child' ? (isTablet ? Math.max(touch.child * 2, 200 * scale) : touch.child * 1.35) : 120,
          paddingHorizontal: size === 'child' ? (isTablet ? space.xl * scale + 8 : space.md) : space.lg,
          backgroundColor: colors[color],
          borderRadius: radii.pill,
          alignSelf: wide ? 'stretch' : 'auto',
        },
        liftShadow('rest'),
        style,
      ]}
      {...rest}
    >
      {icon && !iconAfter && <View style={{ marginRight: iconOnly ? 0 : space.sm }}>{icon}</View>}
      {!iconOnly && (
        <Txt variant={size === 'child' ? 'button' : 'label'} color={textColor} fit style={{ flexShrink: 1 }}>
          {label}
        </Txt>
      )}
      {icon && iconAfter && <View style={{ marginLeft: space.sm }}>{icon}</View>}
      <PencilOutline radius={h / 2} seed={label.length} opacity={0.35} width={2} />
    </PressableScale>
  );
}

/** Round icon-only button (Replay, sound, back on phones). */
export function RoundButton({ label, children, color = 'paper', size = touch.child, style, ...rest }: Omit<PressableScaleProps, 'children'> & {
  label: string; children: React.ReactNode; color?: ColorName; size?: number;
}) {
  return (
    <PressableScale
      accessibilityLabel={label}
      style={[styles.round, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors[color] }, liftShadow('rest'), style]}
      {...rest}
    >
      {children}
    </PressableScale>
  );
}

/** Quiet pill: secondary navigation (sketchbook, stickers, grown-ups entry). */
export function Pill({ label, icon, color = 'paper', textColor = 'ink', minHeight = touch.child, style, ...rest }: Omit<PressableScaleProps, 'children'> & {
  label: string; icon?: React.ReactNode; color?: ColorName; textColor?: ColorName; minHeight?: number;
}) {
  return (
    <PressableScale
      accessibilityLabel={label}
      style={[styles.pill, { minHeight, backgroundColor: colors[color] }, liftShadow('rest'), style]}
      {...rest}
    >
      {icon}
      <Txt variant="label" color={textColor} fit style={{ marginLeft: icon ? space.xs : 0, flexShrink: 1 }}>
        {label}
      </Txt>
    </PressableScale>
  );
}

/* ---------- Speech bubble ---------- */

export function SpeechBubble({ children, tail = 'bottom', style, maxWidth = 420 }: {
  children: React.ReactNode; tail?: 'left' | 'bottom' | 'right'; style?: StyleProp<ViewStyle>; maxWidth?: number;
}) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const path = useMemo(() => (size ? pencilBubble(size.w, size.h, radii.lg, tail) : null), [size, tail]);
  const pad = tail === 'bottom' ? { paddingBottom: 28 + space.md } : tail === 'left' ? { marginLeft: 0 } : null;
  return (
    <View
      style={[{ maxWidth, paddingHorizontal: space.lg, paddingVertical: space.md }, pad, style]}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {path && (
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
          <Path path={path} color={colors.paper} />
          <Path path={path} style="stroke" strokeWidth={2.6} color={colors.ink} opacity={0.75} strokeCap="round" strokeJoin="round" />
        </Canvas>
      )}
      {children}
    </View>
  );
}

/* ---------- Progress dots ---------- */

export function ProgressDots({ count, current }: { count: number; current: number }) {
  const { isTablet } = useLayout();
  const d = isTablet ? 22 : 16;
  return (
    <View style={[styles.dots, { gap: isTablet ? 10 : 7 }]} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: count, now: current + 1 }}>
      {Array.from({ length: count }, (_, i) => (
        <InkDot key={i} filled={i <= current} size={d} />
      ))}
    </View>
  );
}

function InkDot({ filled, size }: { filled: boolean; size: number }) {
  const reduce = useReducedMotion();
  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: withTiming(filled ? 1 : 0, { duration: reduce ? 0 : 350 }) }],
  }));
  return (
    <View style={[styles.dot, { width: size, height: size, borderRadius: size / 2 }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: size / 2, backgroundColor: colors.coral }, anim]} />
    </View>
  );
}

const styles = StyleSheet.create({
  big: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  round: { alignItems: 'center', justifyContent: 'center' },
  pill: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: space.lg, borderRadius: radii.pill,
  },
  dots: { flexDirection: 'row', gap: 10 },
  dot: { backgroundColor: colors.line, overflow: 'hidden' },
});
