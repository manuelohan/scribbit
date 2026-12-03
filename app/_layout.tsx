import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors } from '@/design/tokens';
import { FONT_FILES } from '@/design/typography';
import { FpsProbe } from '@/features/qa/FpsProbe';
import { AnimatedSplash } from '@/features/splash/AnimatedSplash';
import { useQaRoute } from '@/features/qa/useQaRoute';
import { initI18n } from '@/i18n';
import { preloadSfx } from '@/audio/sfx';
import { syncOnLaunch } from '@/store/iap';
import { useApp } from '@/store/useApp';

SplashScreen.preventAutoHideAsync().catch(() => {});
// The animated splash starts on the native splash's exact frame, so the hand-off needs no fade.
SplashScreen.setOptions({ duration: 0, fade: false });

export default function RootLayout() {
  const [fontsLoaded] = useFonts(FONT_FILES);
  const [hydrated, setHydrated] = useState(useApp.persist.hasHydrated());
  const language = useApp((s) => s.language);
  const [splash, setSplash] = useState(true);

  useEffect(() => useApp.persist.onFinishHydration(() => setHydrated(true)), []);

  if (hydrated) initI18n(language ?? undefined);
  const ready = fontsLoaded && hydrated;

  useEffect(() => {
    if (!ready) return;
    // The native splash hides when the animated one is on screen (onReady), or after a beat at worst.
    const t = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 900);
    // Mirror StoreKit's current entitlements (refunds, revocations, Ask to Buy approvals).
    syncOnLaunch();
    preloadSfx();
    return () => clearTimeout(t);
  }, [ready]);
  useQaRoute(ready);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.cream }}>
        <StatusBar style="dark" />
        {__DEV__ && <FpsProbe />}
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.cream },
            animation: 'fade',
            animationDuration: 260,
            // No iOS edge swipe back: every screen has its own back or close button, and a child's
            // horizontal swipe (sketchbook pages, drawing near the left edge) half-started a back
            // transition that, with the fade animation, could leave half the screen blank.
            gestureEnabled: false,
          }}
        >
          <Stack.Screen name="gate" options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }} />
        </Stack>
        {splash && <AnimatedSplash onDone={() => setSplash(false)} onReady={() => SplashScreen.hideAsync().catch(() => {})} />}
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
