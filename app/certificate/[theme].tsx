import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { goalArt, lessonsForTheme } from '@/content/catalogue';
import { themeById } from '@/content/themes';
import { Art } from '@/design/art';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { calmEnter } from '@/design/motion';
import { ScreenBackground } from '@/design/paper';
import { Button, Card, PressableScale, RoundButton, Txt } from '@/design/primitives';
import { GoalImage } from '@/features/home/GoalImage';
import { useApp } from '@/store/useApp';
import { colors, radii, space, touch } from '@/design/tokens';
import { useTypography } from '@/design/typography';
import { useGateGuard } from '@/features/gate/useGateGuard';
import { openStudioApp } from '@/features/grownups/crossPromo';
import { certificateHtml, printSketchbook } from '@/features/grownups/exports';

/** Gated: shown after a child finishes a whole theme. Print a certificate; Tiny Tints card below. */
export default function Certificate() {
  const ok = useGateGuard('certificate');
  const { theme: themeId } = useLocalSearchParams<{ theme: string }>();
  const theme = themeById(themeId ?? '');
  const { t, i18n } = useTranslation();
  const { text } = useTypography();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const childName = useApp((s) => s.childName);
  const [name, setName] = useState(childName);
  if (!ok || !theme) return null;
  const themeName = t(theme.nameKey);

  const print = () =>
    printSketchbook(
      certificateHtml({
        title: t('certificate.title'),
        heading: t('certificate.heading', { theme: themeName }),
        body: t('certificate.body', { theme: themeName }),
        name: name.trim(),
        date: new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(new Date()),
        brand: 'Scribbit · FlyMe Studio',
      }),
    ).catch(() => {});

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm }]}>
      <ScreenBackground name="calm" />
      <View style={[styles.top, { paddingHorizontal: L.gutter }]}>
        <RoundButton label={t('grownups.done')} size={touch.grownup} onPress={() => router.back()}>
          <Icon name="close" size={24} />
        </RoundButton>
        <Txt variant="title" scalable style={{ marginLeft: space.md }}>{t('certificate.title')}</Txt>
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: L.gutter, paddingBottom: insets.bottom + space.xxl }]}>
        <Animated.View entering={calmEnter} style={{ width: '100%', maxWidth: 640, gap: space.lg }}>
          <Card radius={radii.lg} style={styles.preview}>
            <Art name="trophy" size={72} style={{ alignSelf: 'center' }} />
            <Txt variant="label" color="cocoaSoft" align="center" scalable>{t('certificate.title')}</Txt>
            <Txt variant="title" color="coral" align="center" scalable>{t('certificate.heading', { theme: themeName })}</Txt>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={t('certificate.namePlaceholder')}
              placeholderTextColor={colors.cocoaSoft}
              accessibilityLabel={t('certificate.name')}
              style={[text('heading'), styles.input]}
              maxLength={40}
              testID="certificate-name"
            />
            <Txt variant="body" align="center" scalable>{t('certificate.body', { theme: themeName })}</Txt>
            <View style={styles.goals}>
              {lessonsForTheme(theme.id).map((l) => (
                <GoalImage key={l.id} source={goalArt(l.id)} width={52} height={56} />
              ))}
            </View>
          </Card>
          <Button label={t('certificate.print')} icon={<Icon name="print" size={24} color="white" />} onPress={print} testID="certificate-print" />
          <PressableScale onPress={() => openStudioApp('tinyTints')} accessibilityLabel={t('grownups.tinyTints')} testID="tiny-tints-certificate">
            <Card radius={radii.md} style={styles.promo}>
            <Art name="rainbow" size={46} />
            <View style={{ flex: 1, marginLeft: space.md }}>
              <Txt variant="body" scalable>{t('grownups.tinyTints')}</Txt>
              <Txt variant="caption" color="cocoaSoft" scalable>{t('grownups.tinyTintsDesc')}</Txt>
            </View>
            </Card>
          </PressableScale>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: space.md },
  body: { alignItems: 'center' },
  preview: { padding: space.xl, gap: space.md, borderWidth: 6, borderColor: colors.honey, borderRadius: radii.lg },
  input: { borderBottomWidth: 2, borderBottomColor: colors.track, textAlign: 'center', paddingVertical: space.sm, color: colors.cocoa, minHeight: touch.grownup },
  promo: { flexDirection: 'row', alignItems: 'center', padding: space.lg, minHeight: touch.grownup + 24 },
  goals: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
});
