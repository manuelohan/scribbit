import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { themeById } from '@/content/themes';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { calmEnter } from '@/design/motion';
import { BigButton, liftShadow, PressableScale, RoundButton, Sheet, Txt } from '@/design/primitives';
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
  const [name, setName] = useState('');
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
      <View style={[styles.top, { paddingHorizontal: L.gutter }]}>
        <RoundButton label={t('grownups.done')} size={touch.grownup} onPress={() => router.back()}>
          <Icon name="close" size={28} />
        </RoundButton>
        <Txt variant="title" scalable style={{ marginLeft: space.md }}>{t('certificate.title')}</Txt>
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: L.gutter, paddingBottom: insets.bottom + space.xxl }]}>
        <Animated.View entering={calmEnter} style={{ width: '100%', maxWidth: 640, gap: space.lg }}>
          <Sheet style={styles.preview}>
            <Txt variant="label" color="inkSoft" align="center" scalable>{t('certificate.title')}</Txt>
            <Txt variant="title" color="coral" align="center" scalable>{t('certificate.heading', { theme: themeName })}</Txt>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={t('certificate.namePlaceholder')}
              placeholderTextColor={colors.pencil}
              accessibilityLabel={t('certificate.name')}
              style={[text('heading'), styles.input]}
              maxLength={40}
              testID="certificate-name"
            />
            <Txt variant="body" align="center" scalable>{t('certificate.body', { theme: themeName })}</Txt>
          </Sheet>
          <BigButton size="grownup" wide label={t('certificate.print')} icon={<Icon name="print" size={28} />} onPress={print} testID="certificate-print" />
          <PressableScale style={[styles.promo, liftShadow('rest')]} onPress={() => openStudioApp('tinyTints')} accessibilityLabel={t('grownups.tinyTints')} testID="tiny-tints-certificate">
            <Icon name="rainbow" size={40} color="coral" />
            <View style={{ flex: 1, marginLeft: space.md }}>
              <Txt variant="body" scalable>{t('grownups.tinyTints')}</Txt>
              <Txt variant="caption" color="inkSoft" scalable>{t('grownups.tinyTintsDesc')}</Txt>
            </View>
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
  preview: { padding: space.xl, gap: space.md, borderWidth: 6, borderColor: colors.sun },
  input: { borderBottomWidth: 2, borderBottomColor: colors.pencil, textAlign: 'center', paddingVertical: space.sm, color: colors.ink, minHeight: touch.grownup },
  promo: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.paper, borderRadius: radii.md, padding: space.lg, minHeight: touch.grownup + 24 },
});
