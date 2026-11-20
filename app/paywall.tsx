import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EVERYTHING_PRODUCT_ID, themeById, THEMES } from '@/content/themes';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { calmEnter } from '@/design/motion';
import { BigButton, liftShadow, Pill, RoundButton, Txt } from '@/design/primitives';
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
    store().products().then(setProducts).catch(() => setError(true));
  }, [ok]);

  if (!ok) return null;
  const theme = themeById(themeParam ?? '') ?? null;
  const price = (id: string) => products?.find((p) => p.id === id)?.displayPrice;
  const offers = [
    ...(theme ? [{ id: theme.productId, title: t('paywall.pack', { theme: t(theme.nameKey) }), desc: t('paywall.packDesc'), color: theme.card, art: theme.art }] : []),
    { id: EVERYTHING_PRODUCT_ID, title: t('paywall.everything'), desc: t('paywall.everythingDesc'), color: 'coral' as const, art: null },
    ...(!theme ? THEMES.map((th) => ({ id: th.productId, title: t('paywall.pack', { theme: t(th.nameKey) }), desc: t('paywall.packDesc'), color: th.card, art: th.art })) : []),
  ];
  const everythingOwned = owned.includes(EVERYTHING_PRODUCT_ID);
  const cardW = L.isTablet ? Math.min(340, (L.width - L.gutter * 2 - space.lg * 2) / (theme ? 2 : 3)) : L.width - L.gutter * 2;

  const restore = async () => {
    setRestoring('busy');
    const n = await store().restore().catch(() => 0);
    setRestoring(n > 0 ? 'done' : 'none');
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm }]}>
      <View style={[styles.top, { paddingHorizontal: L.gutter }]}>
        <RoundButton label={t('grownups.done')} size={touch.grownup} onPress={() => router.back()} testID="paywall-close">
          <Icon name="close" size={28} />
        </RoundButton>
        <Txt variant="title" scalable style={{ flex: 1, marginLeft: space.md }}>{t('paywall.title')}</Txt>
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: L.gutter, paddingBottom: insets.bottom + space.xxl }]}>
        <Animated.View entering={calmEnter} style={[styles.cards, { gap: space.lg }]}>
          {offers.map((o) => {
            const has = owned.includes(o.id) || (o.id !== EVERYTHING_PRODUCT_ID && everythingOwned);
            const st = status[o.id];
            const isPending = pending.includes(o.id);
            const p = price(o.id);
            const featured = o.id === EVERYTHING_PRODUCT_ID;
            return (
              <View key={o.id} style={[styles.card, { width: cardW }, featured && styles.featured, liftShadow('rest')]} testID={`offer-${o.id}`}>
                <View style={[styles.cardTop, { backgroundColor: colors[o.color] }]}>
                  {o.art ? <Image source={o.art} style={{ width: 96, height: 96 }} contentFit="contain" /> : <Icon name="sparkles" size={64} color="paper" />}
                </View>
                <View style={styles.cardBody}>
                  <Txt variant="heading" align="center" scalable>{o.title}</Txt>
                  <Txt variant="caption" color="inkSoft" align="center" scalable>{featured ? `${o.desc}. ${t('paywall.includes')}` : o.desc}</Txt>
                  {has ? (
                    <Pill label={t('paywall.owned')} icon={<Icon name="check" size={24} color="mint" />} minHeight={touch.grownup} disabled />
                  ) : isPending ? (
                    <Txt variant="caption" align="center" scalable>{t('paywall.pendingDesc')}</Txt>
                  ) : (
                    <BigButton
                      size="grownup"
                      wide
                      label={p ? t('paywall.buy', { price: p }) : t('paywall.loading')}
                      color={featured ? 'coral' : 'sun'}
                      textColor={featured ? 'paper' : 'ink'}
                      disabled={!p || st === 'purchasing'}
                      onPress={() => store().buy(o.id)}
                      testID={`buy-${o.id}`}
                    />
                  )}
                  {st === 'failed' && <Txt variant="caption" color="inkSoft" align="center" scalable>{t('paywall.failed')}</Txt>}
                  {st === 'done' && <Txt variant="caption" align="center" scalable testID="purchase-thanks">{t('paywall.thanks')}</Txt>}
                </View>
              </View>
            );
          })}
        </Animated.View>
        {error && <Txt variant="body" color="inkSoft" align="center" scalable>{t('paywall.unavailable')}</Txt>}
        <Txt variant="label" color="inkSoft" align="center" scalable style={{ marginTop: space.lg }}>{t('paywall.facts')}</Txt>
        <View style={styles.restore}>
          <Pill
            label={restoring === 'busy' ? t('grownups.restoring') : t('grownups.restore')}
            icon={<Icon name="restore" size={26} />}
            minHeight={touch.grownup}
            onPress={restore}
            disabled={restoring === 'busy'}
            testID="restore"
          />
          {restoring === 'done' && <Txt variant="caption" scalable testID="restore-done">{t('grownups.restored')}</Txt>}
          {restoring === 'none' && <Txt variant="caption" scalable>{t('grownups.restoreNone')}</Txt>}
        </View>
        <Txt variant="caption" color="inkSoft" align="center" scalable>{t('grownups.facts')}</Txt>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: space.md },
  body: { alignItems: 'center', gap: space.md },
  cards: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  card: { backgroundColor: colors.paper, borderRadius: radii.md, overflow: 'hidden' },
  featured: { borderWidth: 4, borderColor: colors.coral },
  cardTop: { height: 130, alignItems: 'center', justifyContent: 'center' },
  cardBody: { padding: space.lg, gap: space.sm, alignItems: 'stretch' },
  restore: { alignItems: 'center', gap: space.xs, marginVertical: space.md },
});
