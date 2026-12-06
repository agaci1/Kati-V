import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HorizontalCards } from './card-carousel';
import { previewLimit, rankPlayers } from './ranking';
import { samplePlayers } from './demo';
import { useCopy } from './state';
import { colors, goldShadow, serif, spacing } from './theme';
import { Body, BurgundyButton, GoldButton, Icon, PlayerAvatar, Screen } from './ui';

const filters = ['global', 'friends'] as const;
const rankArtwork = require('../assets/leaderboard-card-art.jpg');
const rankFinishes = [
  { trim: '#f0c96e', bevel: ['#a86f23', '#4b2a0b'], panel: '#291909' },
  { trim: '#d3e0e5', bevel: ['#617481', '#283940'], panel: '#18242b' },
  { trim: '#e7a875', bevel: ['#a76138', '#512b1a'], panel: '#321a11' },
  { trim: '#83c1a4', bevel: ['#29684e', '#103628'], panel: '#0a251c' },
] as const;

function RankCard({ player, rank, width }: { player: (typeof samplePlayers)[number]; rank: number; width: number }) {
  const t = useCopy();
  const finishIndex = Math.min(rank - 1, rankFinishes.length - 1);
  const finish = rankFinishes[finishIndex];
  const rating = player.rating.toLocaleString();
  const { width: windowWidth, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const artBudget = windowWidth > height ? height - insets.top - insets.bottom - 235 : height * 0.48;
  const artHeight = Math.max(64, Math.min(240, width - 8, artBudget));

  return (
    <View accessible accessibilityLabel={`${t('rankPlace')} ${rank}, ${player.name}, ${t('rankRating')} ${rating}`}
      style={[styles.card, { width, borderColor: finish.trim, backgroundColor: finish.panel }]}>
      <LinearGradient colors={finish.bevel} style={[styles.cardFace, { borderColor: finish.trim }]}>
        <View style={[styles.medallion, { width: artHeight * 0.75, height: artHeight }]}>
          <Image
            accessible={false}
            source={rankArtwork}
            resizeMode="stretch"
            style={[styles.art, { left: `${-finishIndex * 100}%` }]}
          />
          <View style={styles.avatarPosition}>
            <PlayerAvatar variant={player.avatar} size={Math.floor(artHeight * 0.35)} />
          </View>
          <View style={styles.ratingPosition}>
            <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.rating, { color: finish.trim }]}>{rating}</Text>
          </View>
        </View>
        <View style={[styles.caption, { backgroundColor: finish.panel, borderColor: finish.trim }]}>
          <Text style={[styles.rank, { color: finish.trim }]}>{rank}.</Text>
          <Text style={styles.name}>{player.name}</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

export function LeaderboardScreen() {
  const t = useCopy();
  const [filter, setFilter] = useState<(typeof filters)[number]>('global');
  const players = filter === 'global' ? samplePlayers : samplePlayers.slice(1);
  const leaders = rankPlayers(players).slice(0, previewLimit);

  return (
    <Screen title="leaderboard" tabs="leaderboard" wide>
      <View style={styles.filters}>
        {filters.map((option) => {
          const Choice = filter === option ? GoldButton : BurgundyButton;
          return (
            <View key={option} style={styles.filter}>
              <Choice selected={filter === option} label={t(option)} onPress={() => setFilter(option)} />
            </View>
          );
        })}
      </View>
      <Body center>{t('preview')}</Body>
      <HorizontalCards key={filter} count={leaders.length + 1} renderCards={(width) => [
        ...leaders.map(({ player, rank }) => <RankCard key={player.id} player={player} rank={rank} width={width} />),
        <View key="all-players" style={[styles.card, styles.allCard, { width }]}>
          <LinearGradient colors={['#19563c', '#081d14']} style={styles.allCardInner}>
            <Icon name="format-list-numbered" size={24} />
            <Body center>{t('leaderboardTop100')}</Body>
            <GoldButton label={t('allPlayers')} onPress={() => router.push('/leaderboard-all')} />
          </LinearGradient>
        </View>,
      ]} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { width: '100%', maxWidth: 440, alignSelf: 'center', flexDirection: 'row', gap: spacing.sm },
  filter: { flex: 1 },
  card: { ...goldShadow, borderRadius: 18, borderWidth: 1, padding: 2 },
  allCard: { borderColor: colors.goldBorder, backgroundColor: colors.emerald },
  allCardInner: {
    flex: 1, minHeight: 94, justifyContent: 'center', gap: spacing.xs,
    padding: spacing.sm, borderRadius: 15,
  },
  cardFace: { flex: 1, borderRadius: 15, borderWidth: 1, overflow: 'hidden' },
  medallion: { alignSelf: 'center', overflow: 'hidden' },
  art: { position: 'absolute', top: 0, width: '400%', height: '100%' },
  avatarPosition: { position: 'absolute', top: '24%', height: '37%', width: '100%', alignItems: 'center', justifyContent: 'center' },
  ratingPosition: {
    position: 'absolute', top: '67%', height: '14%', left: '22%', right: '22%',
    alignItems: 'center', justifyContent: 'center',
  },
  rank: { fontFamily: serif, fontSize: 18, fontWeight: '700' },
  caption: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.xs, padding: spacing.xs, borderTopWidth: 1,
  },
  name: { flexShrink: 1, color: colors.ivory, fontFamily: serif, fontSize: 22, fontWeight: '700', textAlign: 'center' },
  rating: { width: '100%', fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'], textAlign: 'center' },
});
