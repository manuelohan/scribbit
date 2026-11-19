import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { lessonsForTheme } from '@/content/catalogue';
import { themeById } from '@/content/themes';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { RoundButton, Txt } from '@/design/primitives';
import { colors, space } from '@/design/tokens';
import { AskGrownUpBar } from '@/features/home/AskGrownUpBar';
import { LessonCard } from '@/features/home/LessonCard';
import { Mascot } from '@/features/mascot/Mascot';
import { useEntitlements, isUnlocked } from '@/store/entitlements';
import { useApp } from '@/store/useApp';

export default function ThemeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const theme = themeById(id ?? '');
  const lessons = lessonsForTheme(id ?? '');
  const owned = useEntitlements((s) => s.owned);
  const completed = useApp((s) => s.completed);
  const [pulse, setPulse] = useState(0);
  if (!theme) return null;

  const anyLocked = lessons.some((l) => !isUnlocked(l, owned));
  const cols = L.isTablet ? (L.isLandscape ? 5 : 4) : 2;
  const gap = L.isTablet ? space.lg : space.md;
  const innerW = L.width - insets.left - insets.right - L.gutter * 2;
  const cardW = (innerW - gap * (cols - 1)) / cols;
  const openGate = () => router.push(`/gate?next=paywall&theme=${theme.id}`);

  return (
    <View style={[styles.screen, { backgroundColor: colors[theme.soft] }]}>
      <View style={[styles.header, { paddingTop: insets.top + space.sm, paddingHorizontal: insets.left + L.gutter }]}>
        <RoundButton label={t('theme.back')} onPress={() => router.back()} testID="back">
          <Icon name="back" size={40} />
        </RoundButton>
        <Txt variant="title" style={{ flex: 1, marginLeft: space.md }} numberOfLines={1} fit>
          {t(theme.nameKey)}
        </Txt>
        {anyLocked && L.isTablet && <AskGrownUpBar pulseKey={pulse} onPress={openGate} />}
        {L.isTablet && (
          <View style={{ marginLeft: space.md }}>
            <Mascot pose="idle" size={110} />
          </View>
        )}
      </View>
      <ScrollView
        contentContainerStyle={[styles.grid, { gap, paddingHorizontal: insets.left + L.gutter, paddingBottom: insets.bottom + space.xl + (L.isTablet ? 0 : 100) }]}
        showsVerticalScrollIndicator={false}
      >
        {lessons.map((lesson, i) => (
          <LessonCard
            key={lesson.id}
            lesson={lesson}
            index={i}
            width={cardW}
            locked={!isUnlocked(lesson, owned)}
            done={completed.includes(lesson.id)}
            onPress={() => router.push(`/lesson/${lesson.id}`)}
            onLockedPress={() => setPulse((p) => p + 1)}
          />
        ))}
      </ScrollView>
      {anyLocked && !L.isTablet && (
        <View style={[styles.phoneBar, { bottom: insets.bottom + space.sm }]}>
          <AskGrownUpBar pulseKey={pulse} onPress={openGate} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingBottom: space.md, gap: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingTop: space.sm },
  phoneBar: { position: 'absolute', alignSelf: 'center' },
});
