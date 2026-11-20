import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { PressableScale, Txt } from '../../design/primitives';
import { colors } from '../../design/tokens';

const SIZE = 132;

/** Big coral shutter; the ring fills during the 3-2-1 count. */
export function ShutterRing({ label, count, fill, disabled, onPress }: {
  label: string; count: number | null; fill: SharedValue<number>; disabled?: boolean; onPress: () => void;
}) {
  const ring = useMemo(() => {
    const p = Skia.Path.Make();
    p.addArc({ x: 8, y: 8, width: SIZE - 16, height: SIZE - 16 }, -90, 359.9);
    return p;
  }, []);
  const end = useDerivedValue(() => fill.value);
  return (
    <PressableScale accessibilityLabel={label} testID="shutter" onPress={onPress} disabled={disabled} style={styles.wrap}>
      <View style={styles.hard} />
      <View style={styles.outer} />
      <Canvas style={StyleSheet.absoluteFill}>
        <Path path={ring} style="stroke" strokeWidth={10} strokeCap="round" color={colors.white} start={0} end={end} />
      </Canvas>
      <View style={styles.inner}>{count !== null && <Txt variant="title">{String(count)}</Txt>}</View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  hard: { ...StyleSheet.absoluteFillObject, top: 7, bottom: -7, borderRadius: SIZE / 2, backgroundColor: colors.coralShadow },
  outer: { ...StyleSheet.absoluteFillObject, borderRadius: SIZE / 2, backgroundColor: colors.coral },
  inner: { width: SIZE - 40, height: SIZE - 40, borderRadius: (SIZE - 40) / 2, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
});
