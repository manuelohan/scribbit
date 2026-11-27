import { Camera } from 'expo-camera';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { lessonById } from '@/content/catalogue';
import { THEMES } from '@/content/themes';
import { Art, type ArtName } from '@/design/art';
import { Icon, type IconName } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { calmEnter } from '@/design/motion';
import { ScreenBackground } from '@/design/paper';
import { Button, Card, PressableScale, RoundButton, Txt } from '@/design/primitives';
import { colors, radii, space, touch } from '@/design/tokens';
import { useTypography } from '@/design/typography';
import { closeGate } from '@/features/gate/session';
import { useGateGuard } from '@/features/gate/useGateGuard';
import { openStudioApp } from '@/features/grownups/crossPromo';
import { finishedThemes, printSketchbook, saveAllToPhotos, shareSketchbook, sketchbookHtml } from '@/features/grownups/exports';
import { LANGUAGE_CODES, type Language } from '@/i18n';
import { store } from '@/store/iap';
import { useApp } from '@/store/useApp';

function Row({ icon, art, label, detail, onPress, right, testID }: {
  icon?: IconName; art?: ArtName; label: string; detail?: string; onPress?: () => void; right?: React.ReactNode; testID?: string;
}) {
  const body = (
    <>
      <View style={styles.rowIcon}>{art ? <Art name={art} size={36} /> : icon ? <Icon name={icon} size={26} /> : null}</View>
      <View style={{ flex: 1, marginLeft: space.md }}>
        <Txt variant="body" scalable>{label}</Txt>
        {detail ? <Txt variant="caption" color="cocoaSoft" scalable>{detail}</Txt> : null}
      </View>
      {right ?? (onPress ? <Icon name="next" size={22} color="cocoaSoft" /> : null)}
    </>
  );
  return onPress ? (
    <PressableScale style={styles.row} onPress={onPress} accessibilityLabel={label} testID={testID}>{body}</PressableScale>
  ) : (
    <View style={styles.row} accessible accessibilityLabel={label}>{body}</View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space.xs }}>
      <Txt variant="label" color="cocoaSoft" scalable style={{ marginLeft: space.sm }}>{title}</Txt>
      <Card radius={radii.md} style={styles.section}>{children}</Card>
    </View>
  );
}

export default function GrownUps() {
  const ok = useGateGuard('grownups');
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const app = useApp();
  const { text } = useTypography();
  const [camera, setCamera] = useState<'granted' | 'ask' | 'blocked'>('ask');
  const [note, setNote] = useState<string | null>(null);
  const [view, setView] = useState<'main' | 'privacy' | 'about'>('main');

  useEffect(() => {
    Camera.getCameraPermissionsAsync().then((p) =>
      setCamera(p.granted ? 'granted' : p.canAskAgain ? 'ask' : 'blocked'),
    );
  }, []);

  if (!ok) return null;
  const done = () => {
    closeGate();
    router.dismissTo('/');
  };
  const html = () => sketchbookHtml(app.sketchbook, (id) => t(lessonById(id)?.titleKey ?? ''));
  const hasPictures = app.sketchbook.some((e) => e.pictureUri);
  const themesDone = finishedThemes(THEMES.map((th) => th.id), app.completed);
  const version = Constants.expoConfig?.version ?? '1.0.0';

  if (view !== 'main') {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + space.sm, paddingHorizontal: L.gutter }]}>
        <ScreenBackground name="calm" />
        <View style={styles.top}>
          <RoundButton label={t('lesson.back')} size={touch.grownup} onPress={() => setView('main')}>
            <Icon name="back" size={24} />
          </RoundButton>
          <Txt variant="title" scalable style={{ marginLeft: space.md }}>{t(view === 'privacy' ? 'privacy.title' : 'about.title')}</Txt>
        </View>
        <Animated.View entering={calmEnter}>
          <Card radius={radii.md} style={styles.prose}>
            <Txt variant="body" scalable>{view === 'privacy' ? t('privacy.body') : t('about.body', { version })}</Txt>
          </Card>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm }]}>
      <ScreenBackground name="calm" />
      <View style={[styles.top, { paddingHorizontal: L.gutter }]}>
        <Txt variant="title" scalable style={{ flex: 1 }}>{t('grownups.title')}</Txt>
        <Button kind="dark" size="md" label={t('grownups.done')} onPress={done} testID="grownups-done" />
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: L.gutter, paddingBottom: insets.bottom + space.xxl }]}>
        <Animated.View entering={calmEnter} style={{ gap: space.lg, width: '100%', maxWidth: 720, alignSelf: 'center' }}>
          {note && <Txt variant="body" align="center" scalable testID="grownups-note">{note}</Txt>}

          <Section title={t('grownups.sections.child')}>
            <View style={styles.row}>
              <View style={styles.rowIcon}><Art name="star" size={36} /></View>
              <View style={{ flex: 1, marginLeft: space.md }}>
                <Txt variant="body" scalable>{t('grownups.childName')}</Txt>
                <TextInput
                  defaultValue={app.childName}
                  onEndEditing={(e) => app.setChildName(e.nativeEvent.text)}
                  onSubmitEditing={(e) => app.setChildName(e.nativeEvent.text)}
                  placeholder={t('grownups.childNamePlaceholder')}
                  placeholderTextColor={colors.cocoaSoft}
                  accessibilityLabel={t('grownups.childName')}
                  autoCapitalize="words"
                  autoCorrect={false}
                  maxLength={24}
                  returnKeyType="done"
                  style={[text('subheading'), styles.input]}
                  testID="child-name"
                />
                <Txt variant="caption" color="cocoaSoft" scalable>{t('grownups.childNameWhy')}</Txt>
              </View>
            </View>
          </Section>

          <Section title={t('grownups.sections.unlock')}>
            <Row art="gift" label={t('grownups.unlock')} onPress={() => router.push('/paywall')} testID="grownups-unlock" />
            <Row icon="restore" label={t('grownups.restore')} testID="grownups-restore" onPress={async () => {
              setNote(t('grownups.restoring'));
              const n = await store().restore().catch(() => 0);
              setNote(n > 0 ? t('grownups.restored') : t('grownups.restoreNone'));
            }} />
          </Section>

          <Section title={t('grownups.sections.settings')}>
            <Row icon="speaker" label={t('grownups.sounds')} right={<Switch value={app.sounds} onValueChange={app.setSounds} trackColor={{ true: colors.mint }} testID="toggle-sounds" />} />
            <Row icon="music" label={t('grownups.music')} right={<Switch value={app.music} onValueChange={app.setMusic} trackColor={{ true: colors.mint }} testID="toggle-music" />} />
            <View style={[styles.row, styles.langRow]}>
              <View style={styles.langHead}>
                <View style={styles.rowIcon}><Icon name="globe" size={26} /></View>
                <Txt variant="body" scalable style={{ flex: 1, marginLeft: space.md }}>{t('grownups.language')}</Txt>
              </View>
              {/* The chips get their own line on phones, so the label never breaks mid-word. */}
              <View style={[styles.langs, !L.isTablet && { alignSelf: 'stretch', marginLeft: 40 + space.md }]}>
                {LANGUAGE_CODES.map((code: Language) => (
                  <PressableScale key={code} onPress={() => app.setLanguage(code)} accessibilityLabel={t(`lang.${code}`)}
                    accessibilityState={{ selected: i18n.language === code }} testID={`lang-${code}`}
                    style={[styles.lang, i18n.language === code && { backgroundColor: colors.cocoa }]}>
                    <Txt variant="label" color={i18n.language === code ? 'white' : 'cocoa'} scalable>{t(`lang.${code}`)}</Txt>
                  </PressableScale>
                ))}
              </View>
            </View>
            <Row
              art="camera"
              label={t('grownups.camera')}
              detail={`${t(camera === 'granted' ? 'grownups.cameraOn' : 'grownups.cameraOff')}\n${t('grownups.cameraWhy')}`}
              onPress={camera === 'granted' ? undefined : async () => {
                if (camera === 'ask') {
                  const p = await Camera.requestCameraPermissionsAsync();
                  app.setCameraAsked();
                  setCamera(p.granted ? 'granted' : p.canAskAgain ? 'ask' : 'blocked');
                } else Linking.openSettings();
              }}
              testID="grownups-camera"
            />
          </Section>

          <Section title={t('grownups.sections.sketchbook')}>
            {!hasPictures && <Row art="crayons" label={t('grownups.emptySketchbook')} />}
            {hasPictures && (
              <>
                <Row icon="save" label={t('grownups.savePhotos')} onPress={async () => {
                  const n = await saveAllToPhotos(app.sketchbook);
                  setNote(n < 0 ? t('grownups.photosDenied') : t('grownups.saved', { count: n }));
                }} />
                <Row icon="print" label={t('grownups.print')} onPress={() => printSketchbook(html()).catch(() => setNote(t('grownups.printFailed')))} />
                <Row icon="share" label={t('grownups.share')} onPress={() => shareSketchbook(html()).catch(() => {})} />
              </>
            )}
            {themesDone.length === 0 ? (
              <Row art="trophy" label={t('grownups.certificates')} detail={t('grownups.certificatesNone')} />
            ) : (
              themesDone.map((th) => (
                <Row key={th} art="trophy" label={`${t('grownups.certificates')}: ${t(`theme.${th}`)}`} onPress={() => router.push(`/certificate/${th}`)} />
              ))
            )}
          </Section>

          <Section title={t('grownups.sections.about')}>
            <Row icon="shield" label={t('grownups.privacy')} onPress={() => setView('privacy')} testID="grownups-privacy" />
            <Row icon="info" label={t('grownups.about')} onPress={() => setView('about')} />
          </Section>

          <Section title={t('grownups.moreFrom')}>
            <PressableScale style={styles.promo} onPress={() => openStudioApp('tinyTints')} accessibilityLabel={t('grownups.tinyTints')} testID="tiny-tints">
              <View style={styles.promoIcon}><Art name="rainbow" size={46} /></View>
              <View style={{ flex: 1, marginLeft: space.md }}>
                <Txt variant="body" scalable>{t('grownups.tinyTints')}</Txt>
                <Txt variant="caption" color="cocoaSoft" scalable>{t('grownups.tinyTintsDesc')}</Txt>
              </View>
              <Icon name="next" size={22} color="cocoaSoft" />
            </PressableScale>
          </Section>

          <Txt variant="caption" color="cocoaSoft" align="center" scalable>{t('grownups.facts')}</Txt>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  rowIcon: { width: 40, alignItems: 'center' },
  input: { borderBottomWidth: 2, borderBottomColor: colors.track, color: colors.cocoa, paddingVertical: 6, marginVertical: 4, minHeight: 44 },
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: space.md, minHeight: touch.grownup },
  body: { paddingTop: space.sm },
  section: { overflow: 'visible' },
  prose: { padding: space.xl, marginTop: space.md },
  row: {
    flexDirection: 'row', alignItems: 'center', minHeight: touch.grownup + 8, paddingHorizontal: space.lg, paddingVertical: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.track,
  },
  langs: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  langRow: { flexWrap: 'wrap', rowGap: space.sm },
  langHead: { flexDirection: 'row', alignItems: 'center', flexGrow: 1, flexBasis: 200 },
  lang: { minHeight: touch.grownup, minWidth: 64, paddingHorizontal: space.sm, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.honeyGlow },
  promo: { flexDirection: 'row', alignItems: 'center', padding: space.lg, minHeight: touch.grownup + 24 },
  promoIcon: { width: 64, height: 64, borderRadius: 16, backgroundColor: colors.honeyGlow, alignItems: 'center', justifyContent: 'center' },
});
