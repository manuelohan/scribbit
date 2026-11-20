import { Canvas, LinearGradient, RoundedRect, vec } from '@shopify/react-native-skia';
import React, { useEffect, useState } from 'react';
import {
  Pressable, StyleSheet, Text, View,
  type PressableProps, type StyleProp, type TextStyle, type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withSpring, withTiming,
} from 'react-native-reanimated';

import { shapeText } from '../i18n/shape';
import { Art, type ArtName } from './art';
import { useLayout } from './layout';
import { PRESS_SCALE, softTap, springs } from './motion';
import { clay, colors, radii, space, touch, type ClayLevel, type ColorName, type TypeVariant } from './tokens';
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

export function Txt({ children, variant = 'body', color = 'cocoa', align, style, numberOfLines, fit, scalable = false, testID }: TxtProps) {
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

/* ---------- Clay surfaces ---------- */

type Corners = { tl?: number; tr?: number; br?: number; bl?: number };

function cornerStyle(radius: number, corners?: Corners): ViewStyle {
  return {
    borderTopLeftRadius: corners?.tl ?? radius,
    borderTopRightRadius: corners?.tr ?? radius,
    borderBottomRightRadius: corners?.br ?? radius,
    borderBottomLeftRadius: corners?.bl ?? radius,
  };
}

function softShadow(level: ClayLevel, color: string = colors.clay): ViewStyle {
  const c = clay[level];
  if (!c.softOpacity) return {};
  return { shadowColor: color, shadowOpacity: c.softOpacity, shadowRadius: c.softBlur / 2, shadowOffset: { width: 0, height: c.softY } };
}

/**
 * A "clay" surface: a hard offset underlay (built as a view, not `elevation`) plus a soft blur.
 * `style` sizes and pads the surface; children sit on the face.
 */
export function Clay({ children, level = 'card', radius = 30, corners, bg = colors.white, hard, hardColor, style, testID, ...a11y }: {
  children?: React.ReactNode; level?: ClayLevel; radius?: number; corners?: Corners; bg?: string;
  hard?: number; hardColor?: string; style?: StyleProp<ViewStyle>; testID?: string;
  accessible?: boolean; accessibilityLabel?: string; accessibilityRole?: 'image' | 'summary' | 'text';
}) {
  const c = clay[level];
  const h = hard ?? c.hard;
  const shape = cornerStyle(radius, corners);
  return (
    <View style={style} testID={testID} {...a11y}>
      {h > 0 && <View pointerEvents="none" style={[StyleSheet.absoluteFill, shape, { top: h, bottom: -h, backgroundColor: hardColor ?? c.hardColor }]} />}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, shape, { backgroundColor: bg }, softShadow(level)]} />
      {children}
    </View>
  );
}

/** White card, radius 30, clay shadow. */
export function Card(props: React.ComponentProps<typeof Clay>) {
  return <Clay level="card" {...props} />;
}

/* ---------- Pressable clay (buttons, round buttons, chips) ---------- */

type ClayPressProps = Omit<PressableScaleProps, 'children' | 'style'> & {
  children: React.ReactNode;
  height: number;
  width?: number;
  radius: number;
  face: string;
  hardColor: string;
  hard: number;
  /** Soft glow under the face (primary buttons). */
  glow?: string;
  style?: StyleProp<ViewStyle>;
  faceStyle?: StyleProp<ViewStyle>;
};

/** The house press: the face sinks 5 pt onto its hard shadow (Reduce Motion: a fade). */
function ClayPress({ children, height, width, radius, face, hardColor, hard, glow, style, faceStyle, onPressIn, onPressOut, quiet, disabled, ...rest }: ClayPressProps) {
  const reduce = useReducedMotion();
  const pressed = useSharedValue(0);
  const sink = Math.min(5, hard - 2);
  const faceAnim = useAnimatedStyle(() =>
    reduce ? { opacity: 1 - pressed.value * 0.25 } : { transform: [{ translateY: pressed.value * sink }] },
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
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
      style={[{ height: height + hard, width, opacity: disabled ? 0.55 : 1 }, style]}
      {...rest}
    >
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: hard, height, borderRadius: radius, backgroundColor: hardColor }} />
      <Animated.View
        style={[
          { height, borderRadius: radius, backgroundColor: face, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
          glow ? { shadowColor: glow, shadowOpacity: 0.28, shadowRadius: 13, shadowOffset: { width: 0, height: 16 - hard } } : null,
          faceStyle,
          faceAnim,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

type ButtonProps = Omit<PressableScaleProps, 'children' | 'style'> & {
  label: string;
  /** primary = coral (one per screen), secondary = white, dark = cocoa. */
  kind?: 'primary' | 'secondary' | 'dark' | 'quiet';
  art?: ArtName;
  icon?: React.ReactNode;
  size?: 'lg' | 'md';
  style?: StyleProp<ViewStyle>;
  /** Icon only (the label stays as the accessibility label). */
  iconOnly?: boolean;
};

const BUTTON_COLORS = {
  primary: { face: colors.coral, hard: colors.coralShadow, text: 'white' as ColorName, glow: colors.coralShadow },
  secondary: { face: colors.white, hard: clay.button.hardColor, text: 'cocoa' as ColorName, glow: undefined },
  dark: { face: colors.cocoa, hard: '#1E140B', text: 'white' as ColorName, glow: undefined },
  quiet: { face: colors.honeyGlow, hard: clay.chip.hardColor, text: 'cocoa' as ColorName, glow: undefined },
};

/** The pill button: height 68 (iPad), Fredoka 26, 7 pt hard bottom shadow that the face sinks into. */
export function Button({ label, kind = 'primary', art, icon, size = 'lg', style, iconOnly, ...rest }: ButtonProps) {
  const { scale, isTablet } = useLayout();
  const c = BUTTON_COLORS[kind];
  const h = size === 'lg' ? Math.max(touch.grownup, Math.round(touch.child * scale)) : touch.grownup;
  return (
    <ClayPress
      accessibilityLabel={label}
      height={h}
      radius={h / 2}
      face={c.face}
      hardColor={c.hard}
      hard={size === 'lg' ? 7 : 6}
      glow={c.glow}
      style={style}
      faceStyle={{ paddingHorizontal: iconOnly ? 0 : (isTablet ? 32 : 20) * Math.min(1, scale + 0.1), gap: 10 }}
      {...rest}
    >
      {art && <Art name={art} size={h * 0.62} />}
      {icon}
      {!iconOnly && (
        <Txt variant={size === 'lg' ? 'button' : 'label'} color={c.text} fit style={{ flexShrink: 1 }}>
          {label}
        </Txt>
      )}
    </ClayPress>
  );
}

/** Round white button (back, close, replay, sound, grown-ups lock). */
export function RoundButton({ label, children, size = touch.round, bg = colors.white, style, ...rest }: Omit<PressableScaleProps, 'children' | 'style'> & {
  label: string; children: React.ReactNode; size?: number; bg?: string; style?: StyleProp<ViewStyle>;
}) {
  return (
    <ClayPress accessibilityLabel={label} height={size} width={size} radius={size / 2} face={bg} hardColor={clay.chip.hardColor} hard={5} style={style} {...rest}>
      {children}
    </ClayPress>
  );
}

/** Pressable chip (move chips, language chips): height 56, Fredoka 22. Selected = cocoa. */
export function ChipButton({ label, selected, style, height = 56, ...rest }: Omit<PressableScaleProps, 'children' | 'style'> & {
  label: string; selected?: boolean; style?: StyleProp<ViewStyle>; height?: number;
}) {
  const { scale } = useLayout();
  return (
    <ClayPress
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      height={height}
      radius={height / 2}
      face={selected ? colors.cocoa : colors.white}
      hardColor={selected ? '#1E140B' : clay.chip.hardColor}
      hard={5}
      style={style}
      faceStyle={{ paddingHorizontal: 26 * Math.min(1, scale + 0.1) }}
      {...rest}
    >
      <Txt variant="subheading" color={selected ? 'white' : 'cocoa'} fit>{label}</Txt>
    </ClayPress>
  );
}

/** Static white pill (level, star count): height 52, chip shadow, art on the left. */
export function Pill({ children, art, style, height = 52, testID, accessibilityLabel }: {
  children: React.ReactNode; art?: ArtName; style?: StyleProp<ViewStyle>; height?: number; testID?: string; accessibilityLabel?: string;
}) {
  return (
    <Clay level="chip" radius={height / 2} style={[styles.pill, { height, paddingLeft: art ? 8 : 20 }, style]} testID={testID}
      accessible={!!accessibilityLabel} accessibilityLabel={accessibilityLabel}>
      {art && <Art name={art} size={height * 0.76} />}
      {children}
    </Clay>
  );
}

/* ---------- Progress bar ---------- */

/** Track with a honey→coral fill. The fill animates to `value` (0..1) with a soft spring. */
export function Bar({ value, height = 14, style, from }: { value: number; height?: number; style?: StyleProp<ViewStyle>; from?: number }) {
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const v = useSharedValue(from ?? value);
  useEffect(() => {
    v.value = reduce ? withTiming(value, { duration: 220 }) : withSpring(value, { damping: 18, stiffness: 90, mass: 1 });
  }, [value, reduce, v]);
  const fillW = useDerivedValue(() => Math.max(v.value > 0 ? height : 0, Math.min(1, v.value) * w));
  const end = useDerivedValue(() => vec(Math.max(1, fillW.value), 0));
  return (
    <View
      style={[{ height, borderRadius: height / 2, backgroundColor: colors.track, overflow: 'hidden' }, style]}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
    >
      {w > 0 && (
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
          <RoundedRect x={0} y={0} width={fillW} height={height} r={height / 2}>
            <LinearGradient start={vec(0, 0)} end={end} colors={[colors.honeyDeep, colors.coral]} />
          </RoundedRect>
        </Canvas>
      )}
    </View>
  );
}

/* ---------- Speech bubble ---------- */

/** The bunny's one line: a white clay card with a tucked corner pointing at the bunny. */
export function SpeechBubble({ children, tail = 'bottomLeft', style }: {
  children: React.ReactNode; tail?: 'bottomLeft' | 'topLeft' | 'bottomRight' | 'none'; style?: StyleProp<ViewStyle>;
}) {
  const corners: Corners =
    tail === 'bottomLeft' ? { bl: 8 } : tail === 'topLeft' ? { tl: 8 } : tail === 'bottomRight' ? { br: 8 } : {};
  return (
    <Card radius={28} corners={corners} style={[{ paddingHorizontal: space.lg, paddingVertical: 18 }, style]}>
      {children}
    </Card>
  );
}

/* ---------- Step dots ---------- */

/** Done dots coral, the current one larger with a halo, the rest pale. Tap a done dot to go back. */
export function StepDots({ count, current, onPick }: { count: number; current: number; onPick?: (i: number) => void }) {
  const { scale } = useLayout();
  const d = Math.max(11, Math.round(14 * scale));
  const big = Math.max(17, Math.round(22 * scale));
  return (
    <View style={[styles.dots, { gap: Math.round(12 * scale) }]} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: count, now: current + 1 }}>
      {Array.from({ length: count }, (_, i) => (
        <Pressable key={i} disabled={!onPick || i >= current} onPress={() => onPick?.(i)} hitSlop={8} testID={`step-dot-${i}`}
          accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <StepDot state={i < current ? 'done' : i === current ? 'now' : 'todo'} size={i === current ? big : d} />
        </Pressable>
      ))}
    </View>
  );
}

function StepDot({ state, size }: { state: 'done' | 'now' | 'todo'; size: number }) {
  const reduce = useReducedMotion();
  const anim = useAnimatedStyle(() => ({
    width: reduce ? size : withSpring(size, springs.card),
    height: reduce ? size : withSpring(size, springs.card),
  }));
  return (
    <Animated.View
      style={[
        { borderRadius: 999, backgroundColor: state === 'todo' ? colors.trackDot : colors.coral },
        state === 'now' && { outlineWidth: 5, outlineColor: 'rgba(255,122,89,0.25)', outlineStyle: 'solid' },
        anim,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 20 },
  dots: { flexDirection: 'row', alignItems: 'center' },
});

export { radii, space };
