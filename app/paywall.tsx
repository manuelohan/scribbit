import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EVERYTHING_PRODUCT_ID, themeById, THEMES } from '@/content/themes';
import { Art } from '@/design/art';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { calmEnter } from '@/design/motion';
import { ScreenBackground } from '@/design/paper';
import { Button, Card, RoundButton, Txt } from '@/design/primitives';
import { colors, radii, space, touch } from '@/design/tokens';
import { useGateGuard } from '@/features/gate/useGateGuard';
import { useEntitlements } from '@/store/entitlements';
import { store, type StoreProduct } from '@/store/iap';

/** Grown-ups only. Calm by design: fades, live StoreKit prices, no timers or bouncing buttons. */
export default function Paywall() {
  const ok = useGateGuard('paywall');
  const { theme: themeParam } = useLocalSearchParams<{ theme?: string }>();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const owned = useEntitlements((s) => s.owned);
  const status = useEntitlements((s) => s.status);
  const pending = useEntitlements((s) => s.pending);
  const [products, setProducts] = useState<StoreProduct[] | null>(null);
  const [error, setError] = useState(false);
  const [restoring, setRestoring] = useState<'idle' | 'busy' | 'done' | 'none'>('idle');

  useEffect(() => {
    if (!ok) return;
    // The App Store can hang or answer with no products (e.g. before the in-app purchases are live
    // in App Store Connect); after 12 s, or on an empty answer, say so instead of loading forever.
    let settled = false;
    const timer = setTimeout(() => !settled && setError(true), 12000);
    store().products()
      .then((list) => {
        settled = true;
        setProducts(list);
        if (list.length === 0) setError(true);
      })
      .catch(() => {
        settled = true;
        setError(true);
      });
    return () => clearTimeout(timer);
  }, [ok]);

  if (!ok) return null;
  const theme = themeById(themeParam ?? '') ?? null;
  const price = (id: string) => products?.find((p) => p.id === id)?.displayPrice;
  const everythingOwned = owned.includes(EVERYTHING_PRODUCT_ID);
  const packs = theme ? [theme] : THEMES;
  const innerW = Math.min(L.width - L.gutter * 2, 720);
  // Three across: card padding on both sides and two gaps between tiles.
  const tileW = Math.floor((innerW - space.md * 2 - space.sm * 2) / 3) - 1;

  const restore = async () => {
    setRestoring('busy');
    const n = await store().restore().catch(() => 0);
    setRestoring(n > 0 ? 'done' : 'none');
  };

  // One offer: Everything is the single coral button; packs are quiet white ones.
  const offer = (id: string, title: string, desc: string, featured: boolean, art?: number) => {
    const has = owned.includes(id) || (id !== EVERYTHING_PRODUCT_ID && everythingOwned);
    const st = status[id];
    const isPending = pending.includes(id);
    const p = price(id);
    return (
      <Card key={id} radius={radii.md} style={[styles.offer, featured && styles.featured]} testID={`offer-${id}`}>
        <View style={styles.offerHead}>
          {art ? <Image source={art} style={{ width: 64, height: 64 }} contentFit="contain" /> : <Art name="gift" size={64} />}
          <View style={{ flex: 1 }}>
            <Txt variant={featured ? 'heading' : 'subheading'} scalable>{title}</Txt>
            <Txt variant="caption" color="cocoaSoft" scalable>{desc}</Txt>
          </View>
          {!has && !isPending && p && !featured && <Txt variant="subheading" scalable>{p}</Txt>}
        </View>
        {has ? (
          <View style={styles.owned}>
            <Icon name="check" size={22} color="mint" />
            <Txt variant="label" scalable>{t('paywall.owned')}</Txt>
          </View>
        ) : isPending ? (
          <Txt variant="caption" scalable>{t('paywall.pendingDesc')}</Txt>
        ) : (
          <Button
            kind={featured ? 'primary' : 'secondary'}
            size={featured ? 'lg' : 'md'}
            label={p ? t('paywall.buy', { price: p }) : error ? t('paywall.notAvailable') : t('paywall.loading')}
            disabled={!p || st === 'purchasing'}
            onPress={() => store().buy(id)}
            testID={`buy-${id}`}
          />
        )}
        {st === 'failed' && <Txt variant="caption" color="cocoaSoft" align="center" scalable>{t('paywall.failed')}</Txt>}
        {st === 'done' && <Txt variant="caption" align="center" scalable testID="purchase-thanks">{t('paywall.thanks')}</Txt>}
      </Card>
    );
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm }]}>
      <ScreenBackground name="paywall" />
      <View style={[styles.top, { paddingHorizontal: L.gutter }]}>
        <RoundButton label={t('grownups.done')} size={touch.grownup} onPress={() => router.back()} testID="paywall-close">
          <Icon name="close" size={24} />
        </RoundButton>
        <Txt variant="title" scalable style={{ flex: 1, marginLeft: space.md }} numberOfLines={2}>{t('paywall.title')}</Txt>
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: L.gutter, paddingBottom: insets.bottom + space.xxl }]}>
        <Animated.View entering={calmEnter} style={{ width: innerW, gap: space.lg }}>
          <Card radius={radii.lg} style={styles.worlds}>
            {THEMES.map((th) => (
              <View key={th.id} style={[styles.world, { width: tileW, backgroundColor: colors[th.tile] }, theme && th.id !== theme.id && { opacity: 0.45 }]}>
                <Image source={th.art} style={{ width: tileW * 0.62, height: tileW * 0.5 }} contentFit="contain" />
                <Txt variant="label" align="center" numberOfLines={1} fit scalable>{t(th.nameKey)}</Txt>
              </View>
            ))}
          </Card>
          {offer(EVERYTHING_PRODUCT_ID, t('paywall.everything'), `${t('paywall.everythingDesc')}. ${t('paywall.includes')}`, true)}
          {packs.map((th) => offer(th.productId, t('paywall.pack', { theme: t(th.nameKey) }), t('paywall.packDesc'), false, th.art))}
          {error && <Txt variant="body" color="cocoaSoft" align="center" scalable>{t('paywall.unavailable')}</Txt>}
          <Txt variant="label" color="cocoaSoft" align="center" scalable>{t('paywall.facts')}</Txt>
          <View style={styles.restore}>
            <Button
              kind="secondary"
              size="md"
              label={restoring === 'busy' ? t('grownups.restoring') : t('grownups.restore')}
              icon={<Icon name="restore" size={22} />}
              onPress={restore}
              disabled={restoring === 'busy'}
              testID="restore"
            />
            {restoring === 'done' && <Txt variant="caption" scalable testID="restore-done">{t('grownups.restored')}</Txt>}
            {restoring === 'none' && <Txt variant="caption" scalable>{t('grownups.restoreNone')}</Txt>}
          </View>
          <Txt variant="caption" color="cocoaSoft" align="center" scalable>{t('grownups.facts')}</Txt>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.honey },
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: space.md },
  body: { alignItems: 'center' },
  worlds: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, padding: space.md, justifyContent: 'center' },
  world: { borderRadius: 22, alignItems: 'center', paddingVertical: space.sm, paddingHorizontal: 6, gap: 4 },
  offer: { padding: space.lg, gap: space.md },
  featured: { borderWidth: 4, borderColor: colors.coral, borderRadius: radii.md },
  offerHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  owned: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center' },
  restore: { alignItems: 'center', gap: space.xs },
});
