import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { CardCarousel, CardIllustration, HorizontalCards, type GalleryCard } from './card-carousel';
import type { CopyKey } from './copy';
import { demoExperience } from './demo';
import { useCopy } from './state';
import { colors, goldShadow, spacing } from './theme';
import { Body, GameModal, Heading, ProgressBar, Screen } from './ui';

const atlas = { source: require('../assets/help-progression-art.jpg'), columns: 4, rows: 2, tileAspect: 1.35 };
type HelpCard = GalleryCard & { body?: CopyKey };
const helpCards: readonly HelpCard[] = [
  { title: 'rules', detail: 'rulesCardDetail', body: 'rulesBody', art: 0, palette: ['#234a64', '#111f34'] },
  { title: 'faq', detail: 'faqCardDetail', body: 'overtimeBody', art: 1, palette: ['#144632', '#062318'] },
  { title: 'guide', detail: 'guideCardDetail', body: 'guideBody', art: 2, palette: ['#59231d', '#260b0c'] },
  { title: 'support', detail: 'supportCardDetail', body: 'service', art: 3, palette: ['#1e4255', '#0a1c2e'] },
  { title: 'about', detail: 'aboutCardDetail', art: 4, palette: ['#185449', '#0b2825'] },
];

export function HelpScreen() {
  const t = useCopy();
  const [topic, setTopic] = useState<HelpCard | null>(null);
  return (
    <Screen title="help" wide centered>
      <CardCarousel items={helpCards} atlas={atlas} onSelect={(card) => {
        if (card.title === 'about') router.push('/about');
        else setTopic(card);
      }} />
      {topic?.body && (
        <GameModal title={t(topic.title)} onClose={() => setTopic(null)}>
          <Body>{t(topic.body)}</Body>
          {topic.title === 'guide' && <Body>{t('scoringBody')}</Body>}
        </GameModal>
      )}
    </Screen>
  );
}

function ProgressCard({ width, art, palette, children }: {
  width: number; art: number; palette: readonly [string, string]; children: ReactNode;
}) {
  const { height } = useWindowDimensions();
  const artHeight = Math.min(width * 0.64, Math.max(100, height * 0.44));
  const artWidth = Math.min(Math.max(1, width - 8), artHeight * atlas.tileAspect);

  return (
    <View style={[styles.card, { width }]}>
      <LinearGradient style={styles.face} colors={palette}>
        <View style={[styles.artwork, { width: artWidth }]}>
          <CardIllustration atlas={atlas} index={art} width={artWidth} height={artHeight} />
        </View>
        <View style={styles.caption}>{children}</View>
      </LinearGradient>
    </View>
  );
}

export function ProgressionScreen() {
  const t = useCopy();
  const { level, current, target } = demoExperience;
  const experience = `EXP ${current.toLocaleString()} / ${target.toLocaleString()}`;
  return (
    <Screen title="progression" wide centered>
      <HorizontalCards count={2} renderCards={(width) => [
        <ProgressCard key="current" width={width} art={5} palette={['#154934', '#071d14']}>
          <Heading>{t('level')} {level}</Heading>
          <Body center>{t('preview')}</Body>
          <Body center gold>{experience}</Body>
          <ProgressBar value={current / target * 100} label={experience} />
        </ProgressCard>,
        <ProgressCard key="next" width={width} art={6} palette={['#69441a', '#29160b']}>
          <Heading>{t('nextLevel')} · {level + 1}</Heading>
          <Body center>{t('rewards')}</Body>
        </ProgressCard>,
      ]} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    ...goldShadow, borderWidth: 1, borderColor: colors.gold, borderRadius: 17, padding: 2, backgroundColor: '#382715',
  },
  face: { flex: 1, borderWidth: 1, borderColor: colors.goldBorder, borderRadius: 14, overflow: 'hidden' },
  artwork: { alignSelf: 'center' },
  caption: {
    flex: 1, borderTopWidth: 1, borderColor: colors.goldBorder, gap: spacing.xs,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
  },
});
