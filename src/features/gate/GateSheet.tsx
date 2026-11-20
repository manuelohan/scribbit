import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { Icon } from '../../design/icons';
import { useLayout } from '../../design/layout';
import { Card, Clay, PressableScale, Txt } from '../../design/primitives';
import { colors, radii, space, touch } from '../../design/tokens';
import { checkAnswer, makeQuestion, qaFixedQuestion } from './question';

/** Grown-ups gate: a random addition (answer 10–18) and a 0–9 keypad. No lockout. */
export function GateSheet({ onPass, onCancel }: { onPass: () => void; onCancel: () => void }) {
  const { t } = useTranslation();
  const L = useLayout();
  const reduce = useReducedMotion();
  const [q, setQ] = useState(() => qaFixedQuestion() ?? makeQuestion());
  const [typed, setTyped] = useState('');
  const [wrong, setWrong] = useState(false);
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  const press = (d: string) => {
    const next = (typed + d).slice(0, 2);
    setTyped(next);
    setWrong(false);
    if (next.length === 2) {
      if (checkAnswer(q, next)) {
        onPass();
      } else {
        if (!reduce) {
          shake.value = withSequence(
            withTiming(-14, { duration: 50 }), withTiming(14, { duration: 70 }),
            withTiming(-8, { duration: 60 }), withTiming(0, { duration: 60 }),
          );
        }
        setWrong(true);
        setTimeout(() => {
          setQ((old) => makeQuestion(Math.random, old));
          setTyped('');
        }, 350);
      }
    }
  };

  const key = Math.min(touch.grownup + 22, (L.height - 420) / 4);
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'close'];

  return (
    <Card radius={36} style={[styles.sheet, { width: Math.min(460, L.width - 32) }]}>
      <View style={styles.titleRow}>
        <Icon name="lock" size={26} />
        <Txt variant="heading" scalable>{t('gate.title')}</Txt>
      </View>
      <Txt variant="caption" color="cocoaSoft" align="center" scalable>{t('gate.subtitle')}</Txt>
      <Animated.View style={[styles.question, shakeStyle]}>
        <Txt variant="title" align="center" scalable>
          {t('gate.question', { a: q.a, b: q.b })}
        </Txt>
        <View style={[styles.answer, wrong && { borderColor: colors.coral }]} accessibilityLabel={t('gate.answer')}>
          <Txt variant="title" align="center">{typed || ' '}</Txt>
        </View>
        <Txt variant="caption" color="cocoaSoft" align="center" style={{ minHeight: 22 }}>{wrong ? t('gate.wrong') : ' '}</Txt>
      </Animated.View>
      <View style={styles.pad}>
        {keys.map((k) => (
          <PressableScale
            key={k}
            quiet={k !== 'close'}
            testID={`gate-key-${k}`}
            accessibilityLabel={k === 'del' ? t('gate.delete') : k === 'close' ? t('gate.cancel') : k}
            onPress={() => (k === 'del' ? setTyped(typed.slice(0, -1)) : k === 'close' ? onCancel() : press(k))}
            style={[styles.keyWrap, { height: key, minHeight: touch.grownup }]}
          >
            <Clay level="chip" radius={20} bg={k === 'close' ? colors.honeyGlow : colors.white} hard={4} style={styles.key}>
              {k === 'del' ? <Icon name="back" size={26} /> : k === 'close' ? <Icon name="close" size={24} /> : <Txt variant="heading">{k}</Txt>}
            </Clay>
          </PressableScale>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  sheet: { padding: space.xl, alignItems: 'stretch', gap: space.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs },
  question: { alignItems: 'center', marginVertical: space.sm, gap: space.xs },
  answer: {
    minWidth: 120, minHeight: 64, borderRadius: radii.sm, borderWidth: 3, borderColor: colors.track, backgroundColor: colors.paper,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.md,
  },
  pad: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.md },
  keyWrap: { width: '31%' },
  key: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
