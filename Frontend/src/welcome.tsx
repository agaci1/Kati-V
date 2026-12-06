import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { IntroLayout } from './intro-layout';
import { useCopy } from './state';
import { colors, goldShadow, gradients, motion, serif, sizes, spacing } from './theme';

const tips = ['onboarding1', 'onboarding2', 'onboarding3'] as const;
const tipEntrance = FadeInDown.duration(motion.reveal).reduceMotion(ReduceMotion.System);

export function WelcomeScreen() {
  const t = useCopy();
  const [tip, setTip] = useState(0);
  const { width, height } = useWindowDimensions();
  const titleSize = Math.min(width > height ? height * 0.16 : width * 0.14, 100);

  return (
    <IntroLayout>
      <View style={styles.copy}>
        <Text style={styles.eyebrow}>{t('welcome')}</Text>
        <Text accessibilityRole="header" style={[styles.title, { fontSize: titleSize }]}>KATI V</Text>
        <Animated.Text key={tips[tip]} entering={tipEntrance} style={styles.tip} accessibilityLiveRegion="polite">
          {t(tips[tip])}
        </Animated.Text>
        <View style={styles.dots}>
          {tips.map((key, index) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={t(key)}
              accessibilityState={{ selected: index === tip }}
              onPress={() => setTip(index)}
              style={styles.dotTarget}
            >
              <View style={[styles.dot, index === tip && styles.selectedDot]} />
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={t('next')} onPress={() => router.push('/auth')}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
          <LinearGradient colors={gradients.gold} style={styles.buttonInner}>
            <Text style={styles.buttonLabel}>{t('next')}</Text>
            <Text accessible={false} importantForAccessibility="no" style={styles.arrow}>→</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </IntroLayout>
  );
}

const styles = StyleSheet.create({
  copy: { alignItems: 'center' },
  eyebrow: { color: colors.ivory, fontSize: 17, textAlign: 'center' },
  title: { color: colors.goldLight, fontFamily: serif, fontWeight: '700', textAlign: 'center' },
  tip: { color: colors.ivory, fontSize: 16, minHeight: 44, textAlign: 'center', textAlignVertical: 'center', marginTop: spacing.xs },
  dots: { flexDirection: 'row', justifyContent: 'center' },
  dotTarget: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#658873' },
  selectedDot: { backgroundColor: colors.gold },
  button: { width: '100%', maxWidth: 224, borderRadius: 32, backgroundColor: gradients.gold[1], ...goldShadow },
  pressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  buttonInner: {
    minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: 32,
    borderWidth: 1, borderColor: colors.goldLight,
  },
  buttonLabel: { flexShrink: 1, color: colors.ink, fontFamily: serif, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  arrow: { color: colors.ink, fontSize: 21 },
});
