import { FlatList, StyleSheet, Text, View } from 'react-native';
import { demoPlayerId, samplePlayers } from './demo';
import { leaderboardRows } from './ranking';
import { useCopy, useSession } from './state';
import { colors, spacing } from './theme';
import { GameBackground, ScreenHeader, useLandscapeLayout } from './ui';

const rows = leaderboardRows(samplePlayers, demoPlayerId);

export function FullLeaderboardScreen() {
  const t = useCopy();
  const name = useSession((state) => state.name);
  const landscape = useLandscapeLayout();

  return (
    <GameBackground>
      <ScreenHeader title={t('leaderboardTop100')} compact={landscape} />
      <FlatList
        data={rows}
        keyExtractor={({ player }) => player.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={[styles.row, styles.header]}>
            <Text style={[styles.label, styles.rank]}>#</Text>
            <Text style={[styles.label, styles.name]}>{t('name')}</Text>
            <Text style={[styles.label, styles.country]}>{t('leaderboardCountry')}</Text>
            <Text style={[styles.label, styles.points]}>{t('leaderboardPoints')}</Text>
            <Text style={[styles.label, styles.level]}>{t('level')}</Text>
          </View>
        }
        renderItem={({ item: { player, rank } }) => {
          const viewer = player.id === demoPlayerId;
          const playerName = viewer ? `${name} · ${t('leaderboardYou')}` : player.name;
          const country = t(player.country);
          const points = player.rating.toLocaleString();
          return (
            <View accessible
              accessibilityLabel={`${t('rankPlace')} ${rank}, ${playerName}, ${country}, ${t('leaderboardPoints')} ${points}, ${t('level')} ${player.level}`}
              style={[styles.row, viewer && styles.viewer]}>
              <Text style={[styles.value, styles.rank, styles.highlight]}>#{rank}</Text>
              <Text style={[styles.value, styles.name]}>{playerName}</Text>
              <Text style={[styles.value, styles.country]}>{country}</Text>
              <Text style={[styles.value, styles.points, styles.highlight]}>{points}</Text>
              <Text style={[styles.value, styles.level]}>{player.level}</Text>
            </View>
          );
        }}
        ListFooterComponent={<Text style={styles.preview}>{t('preview')}</Text>}
      />
    </GameBackground>
  );
}

const styles = StyleSheet.create({
  list: { width: '100%', maxWidth: 1000, alignSelf: 'center', padding: spacing.md, gap: spacing.xs },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    minHeight: 50, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm,
    backgroundColor: colors.emerald, borderWidth: 1, borderColor: colors.line, borderRadius: 10,
  },
  header: { backgroundColor: colors.forest },
  viewer: { backgroundColor: '#203e5e', borderColor: '#92c9f4', borderWidth: 2 },
  label: { color: colors.goldLight, fontSize: 13, fontWeight: '700' },
  value: { color: colors.ivory, fontSize: 15 },
  rank: { flex: 0.8 },
  name: { flex: 2.1, fontWeight: '700' },
  country: { flex: 1.25 },
  points: { flex: 1, textAlign: 'right', fontVariant: ['tabular-nums'] },
  level: { flex: 0.85, textAlign: 'right', fontVariant: ['tabular-nums'] },
  highlight: { color: colors.goldLight, fontWeight: '700' },
  preview: { color: colors.muted, textAlign: 'center', padding: spacing.sm },
});
