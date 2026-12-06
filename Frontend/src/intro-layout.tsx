import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useState, type ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp, ReduceMotion, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCopy } from './state';
import { sizes, spacing } from './theme';
import { Icon, Texture } from './ui';

const introVideo = require('../assets/welcome-intro.mp4');
const introStill = require('../assets/welcome-intro-still.jpg');
const introAspect = 1128 / 950;
const artEntrance = FadeInUp.duration(700).reduceMotion(ReduceMotion.System);
const copyEntrance = FadeInDown.duration(560).delay(110).reduceMotion(ReduceMotion.System);

function IntroVideo() {
  const player = useVideoPlayer(introVideo, (video) => { video.play(); });
  const [showVideo, setShowVideo] = useState(false);

  return (
    <VideoView
      player={player}
      style={[StyleSheet.absoluteFill, !showVideo && styles.hiddenVideo]}
      contentFit="contain"
      surfaceType="textureView"
      nativeControls={false}
      playsInline
      onFirstFrameRender={() => setShowVideo(true)}
    />
  );
}

export function IntroLayout({ children, onBack }: { children: ReactNode; onBack?: () => void }) {
  const t = useCopy();
  const reduceMotion = useReducedMotion();
  const [focused, setFocused] = useState(false);
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => setFocused(false);
  }, []));
  const { width, height, fontScale } = useWindowDimensions();
  const sideBySide = width > height && width >= 600 && fontScale < 1.6;
  const videoSpace = height * 0.82 - (onBack ? sizes.touch : 0);
  const videoWidth = Math.min(sideBySide ? videoSpace * introAspect : width - 2 * spacing.lg, 560);

  return (
    <LinearGradient colors={['#103521', '#061b11', '#030a06']} end={{ x: 1, y: 0.85 }} style={styles.fill}>
      <Texture id="intro-weave" />
      <SafeAreaView style={styles.fill}>
        {onBack && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('back')}
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          >
            <Icon name="chevron-left" size={28} />
          </Pressable>
        )}
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={[styles.layout, sideBySide && styles.row]}>
            <Animated.View
              entering={artEntrance}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={[styles.art, sideBySide && styles.artColumn]}
            >
              <View style={[styles.videoFrame, { width: videoWidth }]}>
                <Image source={introStill} resizeMode="contain" style={styles.still} />
                {focused && !reduceMotion && <IntroVideo />}
              </View>
            </Animated.View>
            <Animated.View entering={copyEntrance} style={[styles.copy, sideBySide && styles.copyColumn]}>
              {children}
            </Animated.View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  back: {
    alignSelf: 'flex-start', marginLeft: spacing.md, minWidth: sizes.touch, minHeight: sizes.touch,
    alignItems: 'center', justifyContent: 'center',
  },
  pressed: { opacity: 0.72 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  layout: { width: '100%', maxWidth: 1280, alignSelf: 'center', alignItems: 'center', gap: spacing.md },
  row: { flexDirection: 'row' },
  art: { width: '100%', alignItems: 'center', justifyContent: 'center' },
  artColumn: { flex: 1.15, width: undefined },
  videoFrame: { maxWidth: '100%', aspectRatio: introAspect, overflow: 'hidden', borderRadius: 8 },
  still: { width: '100%', height: '100%' },
  hiddenVideo: { opacity: 0 },
  copy: { width: '100%', maxWidth: 540 },
  copyColumn: { flex: 1, width: undefined },
});
