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
import { useQaRoute } from '@/features/qa/useQaRoute';
import { initI18n } from '@/i18n';
import { preloadSfx } from '@/audio/sfx';
import { syncOnLaunch } from '@/store/iap';
import { useApp } from '@/store/useApp';

SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 250, fade: true });

export default function RootLayout() {
  const [fontsLoaded] = useFonts(FONT_FILES);
  const [hydrated, setHydrated] = useState(useApp.persist.hasHydrated());
  const language = useApp((s) => s.language);

  useEffect(() => useApp.persist.onFinishHydration(() => setHydrated(true)), []);

  if (hydrated) initI18n(language ?? undefined);
  const ready = fontsLoaded && hydrated;

  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync().catch(() => {});
    // Mirror StoreKit's current entitlements (refunds, revocations, Ask to Buy approvals).
    syncOnLaunch();
    preloadSfx();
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
          }}
        >
          <Stack.Screen name="gate" options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }} />
        </Stack>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
