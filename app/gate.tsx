import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { calmEnter } from '@/design/motion';
import { colors } from '@/design/tokens';
import { GateSheet } from '@/features/gate/GateSheet';
import { passGate } from '@/features/gate/session';

/**
 * Everything commercial or outbound sits behind this screen. `next` is one of the
 * gated destinations; anything else is ignored.
 */
const DESTINATIONS = ['grownups', 'paywall', 'certificate', 'camera'] as const;

export default function Gate() {
  const params = useLocalSearchParams<{ next?: string; theme?: string; lesson?: string }>();
  const next = DESTINATIONS.find((d) => d === params.next) ?? 'grownups';

  const onPass = () => {
    passGate();
    if (next === 'camera') {
      router.replace(`/snap/${params.lesson ?? ''}?granted=1`);
    } else if (next === 'paywall') {
      router.replace(params.theme ? `/paywall?theme=${params.theme}` : '/paywall');
    } else if (next === 'certificate') {
      router.replace(`/certificate/${params.theme ?? 'animals'}`);
    } else {
      router.replace('/grownups');
    }
  };

  return (
    <View style={[StyleSheet.absoluteFill, styles.scrim]}>
      <Animated.View entering={calmEnter}>
        <GateSheet onPass={onPass} onCancel={() => router.back()} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { backgroundColor: colors.scrim, alignItems: 'center', justifyContent: 'center' },
});
