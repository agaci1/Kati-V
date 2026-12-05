import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn, FadeInDown, FadeOut, LinearTransition, ReduceMotion,
  useAnimatedStyle, useSharedValue, withDelay, withTiming,
} from 'react-native-reanimated';
import type { Card, PublicSeat, TableView } from './match';
import { useCopy } from './state';
import { colors, goldShadow, gradients, motion, serif, spacing } from './theme';
import { Body, Icon, Panel, PlayerAvatar, Texture, useLandscapeLayout } from './ui';

export function PlayingCard({ card, selected = false, disabled = false, compact = false, onPress }: {
  card: Card; selected?: boolean; disabled?: boolean; compact?: boolean; onPress?: () => void;
}) {
  const red = card.suit === '♥' || card.suit === '♦';
  const face = (
    <LinearGradient colors={['#fff5dd', '#e4c998']} style={[styles.card, compact && styles.compactCard, selected && styles.selected]}>
      <Text style={[styles.rank, red && styles.red]}>{card.rank}{card.suit}</Text>
      <Text style={[styles.pip, compact && styles.compactPip, red && styles.red]}>{card.suit}</Text>
    </LinearGradient>
  );
  if (!onPress) return <View accessible accessibilityLabel={`${card.rank} ${card.suit}`}>{face}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${card.rank} ${card.suit}`}
      accessibilityState={{ selected, disabled }} disabled={disabled} onPress={onPress} style={disabled && styles.unavailable}>
      {face}
    </Pressable>
  );
}

export function CardBack({ small = false }: { small?: boolean }) {
  return (
    <LinearGradient colors={gradients.burgundy} style={[styles.back, small && styles.smallBack]}>
      <Icon name="cards-spade" size={small ? 13 : 29} />
    </LinearGradient>
  );
}

export function CardHand({ cards, canPlay, onSelect }: {
  cards: readonly Card[]; canPlay?: (card: Card) => boolean; onSelect?: (card: Card | null) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const landscape = useLandscapeLayout();
  const hand = cards.map((card, index) => {
    const key = card.rank + card.suit;
    return (
      <Animated.View key={key} layout={LinearTransition.duration(160)}
        entering={FadeInDown.duration(motion.reveal).delay(index * 24).reduceMotion(ReduceMotion.System)}>
        <PlayingCard card={card} compact={landscape} selected={key === selected}
          disabled={canPlay ? !canPlay(card) : false} onPress={() => {
            const next = key === selected ? null : key;
            setSelected(next);
            onSelect?.(next ? card : null);
          }} />
      </Animated.View>
    );
  });
  return landscape
    ? <View style={styles.landscapeHand}>{hand}</View>
    : <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.hand}>{hand}</ScrollView>;
}

export function PlayerSeat({ player, active, team }: { player: PublicSeat; active: boolean; team?: string }) {
  const t = useCopy();
  return (
    <View style={styles.seat} accessible accessibilityLabel={
      [active && t('turn'), player.name, team, `${player.remaining} ${t('cards')}`].filter(Boolean).join(', ')
    }>
      <PlayerAvatar variant={player.avatar} size={34} active={active} />
      <Text style={[styles.seatName, active && styles.activeSeat]} numberOfLines={1}>{player.name}</Text>
      {team && <Text style={styles.team}>{team}</Text>}
      <View style={styles.cardsCount}><CardBack small /><Body>{player.remaining}</Body></View>
    </View>
  );
}

export function FloorIndicator({ view }: { view: TableView }) {
  const t = useCopy();
  return (
    <View style={styles.summary}>
      <Body gold>{view.floor > 5 ? `${t('overtime')} · ${t('floor')} ${view.floor}` : `${t('floor')} ${view.floor} / 5`}</Body>
      <Body>{t('trick')} {view.trick} / {view.tricksPerFloor}</Body>
    </View>
  );
}

export function Scoreboard({ labels, scores }: { labels: readonly string[]; scores: readonly number[] }) {
  return (
    <Panel><View style={styles.scores}>
      {labels.map((name, index) => (
        <View key={index} style={styles.score}><Body center>{name}</Body><Body center gold>{scores[index]}</Body></View>
      ))}
    </View></Panel>
  );
}

function DealtCard({ x, y, index }: { x: number; y: number; index: number }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(index * 100, withTiming(1, { duration: 290, reduceMotion: ReduceMotion.System }));
  }, [index, progress]);
  const movement = useAnimatedStyle(() => ({
    transform: [{ translateX: x * progress.value }, { translateY: y * progress.value }],
  }));
  return (
    <Animated.View entering={FadeIn.duration(160).delay(index * 100).reduceMotion(ReduceMotion.System)}
      style={[styles.flyingCard, movement]}><CardBack small /></Animated.View>
  );
}

export type PreviewPhase = 'cut' | 'splitting' | 'deal' | 'hand' | 'collect' | 'collected';
export function GameTable({ view, phase, played, onCut, live = false }: {
  view: TableView; phase: PreviewPhase; played: TableView['played']; onCut: () => void; live?: boolean;
}) {
  const t = useCopy();
  const [feltSize, setFeltSize] = useState({ width: 0, height: 0 });
  const seat = (index: number) => {
    const player = view.seats[index];
    const team = player.team ? t(player.team === 'A' ? 'teamA' : 'teamB') : undefined;
    return <PlayerSeat player={live || phase === 'hand' ? player : {
      ...player, remaining: phase === 'cut' || phase === 'splitting' || phase === 'deal' ? 0 : view.tricksPerFloor - 1,
    }} active={!(live && phase === 'collect') && index === (phase === 'cut' || phase === 'splitting' ? view.cutterSeat
      : phase === 'deal' ? view.firstRecipient : phase === 'collected' ? view.nextLeader : view.turnSeat)} team={team} />;
  };
  const four = view.seats.length === 4;
  const x = feltSize.width * 0.32;
  const y = feltSize.height * 0.32;
  const destinations = four ? [[0, y], [-x, 0], [0, -y], [x, 0]] : [[0, y], [-x, -y / 3], [x, -y / 3]];
  const dealOrder = [...destinations.slice(view.firstRecipient), ...destinations.slice(0, view.firstRecipient)];
  return (
    <LinearGradient colors={gradients.felt} style={styles.felt}
      onLayout={({ nativeEvent: { layout: { width, height } } }) => setFeltSize({ width, height })}>
      <View pointerEvents="none" style={styles.feltRim} />
      <Texture id="felt-weave" />
      {four && seat(2)}
      <View style={styles.tableRow}>
        {seat(1)}
        <View style={styles.centerTable}>
          {phase === 'cut' && <Pressable accessibilityRole="button" accessibilityLabel={t('cut')} onPress={onCut}>
            <CardBack />
          </Pressable>}
          {phase === 'splitting' && <Animated.View entering={FadeIn.duration(motion.cut).reduceMotion(ReduceMotion.System)}
            style={styles.split}><CardBack /><CardBack /></Animated.View>}
          {(phase === 'hand' || phase === 'collect') && (
            <Animated.View key={phase} entering={FadeIn.duration(motion.reveal)}
              exiting={FadeOut.duration(motion.collect).reduceMotion(ReduceMotion.System)} style={styles.played}>
              {played.map(({ card, seat: playedBy }) => (
                <View key={playedBy} accessible accessibilityLabel={`${view.seats[playedBy].name}, ${card.rank} ${card.suit}`}>
                  <PlayingCard card={card} />
                </View>
              ))}
            </Animated.View>
          )}
          {phase === 'collected' && <Icon name="cards-spade" size={38} />}
        </View>
        {seat(four ? 3 : 2)}
      </View>
      {seat(0)}
      {phase === 'deal' && <View style={styles.dealOrigin} pointerEvents="none">
        {dealOrder.map(([dx, dy], index) => <DealtCard key={index} x={dx} y={dy} index={index} />)}
      </View>}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { width: 49, height: 70, borderRadius: 6, borderWidth: 1, borderColor: '#a88146', padding: 3, ...goldShadow },
  compactCard: { width: 36, height: 46, padding: 2 },
  compactPip: { fontSize: 15 },
  landscapeHand: { flexDirection: 'row', flexWrap: 'wrap', paddingVertical: spacing.xs, gap: 4 },
  unavailable: { opacity: 0.4 },
  selected: { transform: [{ translateY: -6 }], borderWidth: 2, borderColor: colors.gold },
  rank: { color: colors.ink, fontWeight: '800', fontSize: 13 },
  pip: { color: colors.ink, fontFamily: serif, fontSize: 27, textAlign: 'center' },
  red: { color: '#8e1e20' },
  back: { width: 49, height: 70, borderRadius: 6, borderColor: colors.gold, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  smallBack: { width: 16, height: 22, borderWidth: 1, borderRadius: 3 },
  hand: { paddingVertical: spacing.sm, gap: spacing.xs },
  seat: { alignItems: 'center', gap: 3, width: 70 },
  seatName: { color: colors.ivory, fontWeight: '700', fontSize: 13 },
  activeSeat: { color: colors.goldLight },
  team: { color: colors.muted, fontSize: 10, textAlign: 'center' },
  cardsCount: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  summary: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.xs },
  scores: { flexDirection: 'row', gap: spacing.xs },
  score: { flex: 1 },
  felt: { alignItems: 'center', justifyContent: 'space-evenly', minHeight: 250, paddingVertical: spacing.sm, borderRadius: 34, borderWidth: 6, borderColor: colors.goldBorder, overflow: 'hidden' },
  tableRow: { width: '100%', flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xs },
  centerTable: { flex: 1, minHeight: 72, alignItems: 'center', justifyContent: 'center' },
  played: { flexDirection: 'row', flexWrap: 'wrap', gap: 3, justifyContent: 'center' },
  split: { flexDirection: 'row', gap: spacing.sm },
  feltRim: { ...StyleSheet.absoluteFillObject, margin: 4, borderRadius: 24, borderWidth: 1, borderColor: colors.gold },
  dealOrigin: { position: 'absolute', top: '50%', left: '50%' },
  flyingCard: { position: 'absolute', top: -11, left: -8 },
});
