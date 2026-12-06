import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CardCarousel, type GalleryCard } from './card-carousel';
import type { CopyKey } from './copy';
import { demoBalance } from './demo';
import { useCopy, useSession } from './state';
import { colors, sizes, spacing } from './theme';
import { Heading, Icon, Screen, useLandscapeLayout, VeagleBalance, type IconName } from './ui';

type MenuCard = GalleryCard & { route: Href; mode?: 'online' | 'ai' };

const cards = {
  play: { title: 'play', detail: 'playTile', route: '/modes', art: 0, palette: ['#59231d', '#260b0c'] },
  online: { title: 'online', detail: 'onlineTile', route: '/online-tables', mode: 'online', art: 1, palette: ['#144632', '#062318'] },
  tournaments: { title: 'tournaments', detail: 'tournamentTile', route: '/tournaments', art: 2, palette: ['#664417', '#2b190a'] },
  bots: { title: 'ai', detail: 'botsTile', route: '/config', mode: 'ai', art: 3, palette: ['#4d305c', '#25142e'] },
  friends: { title: 'friends', detail: 'friendsTile', route: '/friends', art: 4, palette: ['#154450', '#0a202b'] },
  challenges: { title: 'challenges', detail: 'challengesTile', route: '/challenges', art: 5, palette: ['#533861', '#251731'] },
  progression: { title: 'progression', detail: 'progressTile', route: '/progression', art: 6, palette: ['#185449', '#0b2825'] },
  rules: { title: 'help', detail: 'rulesTile', route: '/help', art: 7, palette: ['#234a64', '#111f34'] },
} as const satisfies Record<string, MenuCard>;

const sections = [
  { label: 'playSection', icon: 'cards-playing-outline', cards: [cards.play, cards.online, cards.tournaments, cards.bots] },
  { label: 'communitySection', icon: 'account-group-outline', cards: [cards.friends, cards.tournaments] },
  { label: 'progressSection', icon: 'shield-star-outline', cards: [cards.progression, cards.challenges, cards.rules] },
] satisfies { label: CopyKey; icon: IconName; cards: MenuCard[] }[];

const homeAtlas = { source: require('../assets/home-card-art.jpg'), columns: 4, rows: 2, tileAspect: 1.35 };

export function HomeScreen() {
  const t = useCopy();
  const landscape = useLandscapeLayout();
  const update = useSession((state) => state.update);
  const [active, setActive] = useState(0);
  const section = sections[active];

  return (
    <Screen tabs="home" wide>
      <View style={styles.header}>
        <View style={landscape && styles.headerSide}><VeagleBalance amount={demoBalance} /></View>
        {landscape && <View style={styles.headerTitle}><Heading>{t('home')}</Heading></View>}
        <View style={landscape && [styles.headerSide, styles.headerRight]}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('settings')} style={styles.settings}
            onPress={() => router.push('/settings')}>
            <Icon name="cog-outline" />
          </Pressable>
        </View>
      </View>
      {!landscape && <Heading>{t('home')}</Heading>}
      <View accessibilityRole="tablist" style={styles.sections}>
        {sections.map(({ label, icon }, index) => (
          <Pressable key={label} accessibilityRole="tab" accessibilityState={{ selected: index === active }}
            onPress={() => setActive(index)} style={[styles.section, index === active && styles.activeSection]}>
            <Icon name={icon} size={18} />
            <Text style={[styles.sectionLabel, index === active && styles.activeLabel]}>{t(label)}</Text>
          </Pressable>
        ))}
      </View>
      <CardCarousel<MenuCard> key={section.label} items={section.cards} atlas={homeAtlas} onSelect={(card) => {
        if (card.mode) update({ mode: card.mode });
        router.push(card.route);
      }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerSide: { flex: 1, alignItems: 'flex-start' },
  headerTitle: { flex: 2 },
  headerRight: { alignItems: 'flex-end' },
  settings: {
    width: sizes.touch, height: sizes.touch, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.forest, borderWidth: 1, borderColor: colors.goldBorder, borderRadius: sizes.radius,
  },
  sections: {
    flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'center', justifyContent: 'center',
    backgroundColor: colors.emerald, borderWidth: 1, borderColor: colors.goldBorder, borderRadius: 20, padding: 2,
  },
  section: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs,
    minHeight: 44, paddingHorizontal: spacing.sm, borderColor: 'transparent', borderWidth: 1, borderRadius: 17,
  },
  activeSection: { backgroundColor: '#52401f', borderColor: colors.goldBorder },
  sectionLabel: { color: colors.ivory, fontWeight: '700', fontSize: 14 },
  activeLabel: { color: colors.goldLight },
});
