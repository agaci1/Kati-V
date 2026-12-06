import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn, FadeInDown, FadeOut, LinearTransition, ReduceMotion,
  useAnimatedStyle, useSharedValue, withDelay, withTiming,
} from 'react-native-reanimated';
import type { Card, PublicSeat, TableView } from './match';
import { leadingPlay } from './offline';
import { useCopy } from './state';
import { colors, goldShadow, gradients, motion, serif, spacing } from './theme';
import { Body, Icon, Panel, PlayerAvatar, Texture, useLandscapeLayout, type IconName } from './ui';

export function PlayingCard({ card, selected = false, disabled = false, compact = false, width, leading = false, onPress }: {
  card: Card; selected?: boolean; disabled?: boolean; compact?: boolean; width?: number; leading?: boolean; onPress?: () => void;
}) {
  const red = card.suit === '♥' || card.suit === '♦';
  const face = (
    <LinearGradient colors={leading ? ['#fff8d6', '#f7d37b'] : ['#fff5dd', '#e4c998']} style={[styles.card, compact && styles.compactCard, width !== undefined && { width, height: Math.round(width * 1.3) }, leading && styles.leadingFace, selected && styles.selected]}>
      <Text style={[styles.rank, width !== undefined && width < 33 && styles.smallRank, red && styles.red]}>{card.rank}{card.suit}</Text>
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
  const [handWidth, setHandWidth] = useState(0);
  const cardWidth = handWidth && cards.length
    ? Math.max(28, Math.min(49, Math.floor((handWidth - (cards.length - 1) * 4) / cards.length)))
    : 36;
  const hand = cards.map((card, index) => {
    const key = card.rank + card.suit;
    return (
      <Animated.View key={key} layout={LinearTransition.duration(160)}
        entering={FadeInDown.duration(motion.reveal).delay(index * 24).reduceMotion(ReduceMotion.System)}>
        <PlayingCard card={card} width={landscape ? cardWidth : undefined} compact={landscape} selected={key === selected}
          disabled={canPlay ? !canPlay(card) : false} onPress={() => {
            const next = key === selected ? null : key;
            setSelected(next);
            onSelect?.(next ? card : null);
          }} />
      </Animated.View>
    );
  });
  return (
    <ScrollView horizontal
      onLayout={({ nativeEvent }) => setHandWidth(nativeEvent.layout.width)}
      showsHorizontalScrollIndicator={!landscape}
      contentContainerStyle={landscape ? styles.landscapeHand : styles.hand}>
      {hand}
    </ScrollView>
  );
}

const levelFrames: readonly { minimum: number; trim: string; color: string; icon: IconName }[] = [
  { minimum: 12, trim: '#f4cf71', color: '#3b7260', icon: 'crown' },
  { minimum: 11, trim: '#e6ae86', color: '#79392c', icon: 'shield-star' },
  { minimum: 10, trim: '#b8e0ad', color: '#375b29', icon: 'star-four-points' },
  { minimum: 1, trim: '#c5d8e7', color: '#244d75', icon: 'shield' },
];

type SeatPosition = 'top' | 'left' | 'right' | 'bottom';

function PlayerSeat({ player, active, team, level, position }: {
  player: PublicSeat; active: boolean; team?: string; level?: number; position: SeatPosition;
}) {
  const t = useCopy();
  const frame = levelFrames.find(({ minimum }) => level !== undefined && level >= minimum);
  const portrait = (
    <LinearGradient colors={[frame?.color ?? colors.forest, colors.background]} style={[
      styles.portrait, { borderColor: frame?.trim ?? colors.goldBorder }, active && styles.activePortrait,
    ]}>
      <PlayerAvatar variant={player.avatar} size={38} square />
      {frame && <View style={[styles.levelBadge, { backgroundColor: frame.color, borderColor: frame.trim }]}>
        <Icon name={frame.icon} size={10} />
        <Text style={styles.levelNumber}>{level}</Text>
      </View>}
    </LinearGradient>
  );
  const info = (
    <View style={styles.seatInfo}>
      <Text style={[styles.seatName, active && styles.activeSeat]} numberOfLines={1}>{player.name}</Text>
      <Text style={styles.team} numberOfLines={1}>{[team, `♠ ${player.remaining}`].filter(Boolean).join(' · ')}</Text>
    </View>
  );
  return (
    <View style={[styles.seat, styles[position]]} accessible accessibilityLabel={
      [active && t('turn'), player.name, team, level !== undefined && `${t('level')} ${level}`,
        `${player.remaining} ${t('cards')}`].filter(Boolean).join(', ')
    }>
      {portrait}{info}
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
export function GameTable({ view, phase, played, onCut, live = false, levels }: {
  view: TableView; phase: PreviewPhase; played: TableView['played']; onCut: () => void; live?: boolean;
  levels?: readonly (number | undefined)[];
}) {
  const t = useCopy();
  const landscape = useLandscapeLayout();
  const [feltSize, setFeltSize] = useState({ width: 0, height: 0 });
  const seat = (index: number, position: SeatPosition) => {
    const player = view.seats[index];
    const team = player.team ? t(player.team === 'A' ? 'teamA' : 'teamB') : undefined;
    return <PlayerSeat player={live || phase === 'hand' ? player : {
      ...player, remaining: phase === 'cut' || phase === 'splitting' || phase === 'deal' ? 0 : view.tricksPerFloor - 1,
    }} position={position} level={levels?.[index]} active={!(live && phase === 'collect') && index === (phase === 'cut' || phase === 'splitting' ? view.cutterSeat
      : phase === 'deal' ? view.firstRecipient : phase === 'collected' ? view.nextLeader : view.turnSeat)} team={team} />;
  };
  const four = view.seats.length === 4;
  const leadingSeat = leadingPlay(played)?.seat;
  const playedWidth = Math.min(62, Math.max(26, Math.floor((feltSize.width - 30 - 3 * 6) / 4)));
  const x = feltSize.width * 0.35;
  const y = feltSize.height * 0.32;
  const destinations = four ? [[0, y], [-x, 0], [0, -y], [x, 0]] : [[0, y], [-x, -y / 3], [x, -y / 3]];
  const dealOrder = [...destinations.slice(view.firstRecipient), ...destinations.slice(0, view.firstRecipient)];
  return (
    <View style={[styles.table, landscape && styles.compactTable]}>
      <LinearGradient colors={gradients.felt} style={styles.felt}
        onLayout={({ nativeEvent: { layout: { width, height } } }) => setFeltSize({ width, height })}>
        <Texture id="felt-weave" />
        <View pointerEvents="none" style={styles.feltRim} />
        <View style={styles.centerTable}>
          {phase === 'cut' && <Pressable accessibilityRole="button" accessibilityLabel={t('cut')} onPress={onCut}>
            <CardBack />
          </Pressable>}
          {phase === 'splitting' && <Animated.View entering={FadeIn.duration(motion.cut).reduceMotion(ReduceMotion.System)}
            style={styles.split}><CardBack /><CardBack /></Animated.View>}
          {(phase === 'hand' || phase === 'collect') && (
            <Animated.View key={phase} entering={FadeIn.duration(motion.reveal).reduceMotion(ReduceMotion.System)}
              exiting={FadeOut.duration(motion.collect).reduceMotion(ReduceMotion.System)} style={styles.played}>
              {played.map(({ card, seat: playedBy }) => {
                const name = view.seats[playedBy].name;
                const leading = playedBy === leadingSeat;
                return (
                  <View key={playedBy} style={[styles.trickCard, { width: playedWidth }]} accessible accessibilityLabel={
                    [name, `${card.rank} ${card.suit}`, leading && t('leadingCard')].filter(Boolean).join(', ')
                  }>
                    <Text style={[styles.playedName, leading && styles.activeSeat]} numberOfLines={1}>{name}</Text>
                    <PlayingCard card={card} width={playedWidth} leading={leading} />
                  </View>
                );
              })}
            </Animated.View>
          )}
          {phase === 'collected' && <Icon name="cards-spade" size={38} />}
        </View>
        {phase === 'deal' && <View style={styles.dealOrigin} pointerEvents="none">
          {dealOrder.map(([dx, dy], index) => <DealtCard key={index} x={dx} y={dy} index={index} />)}
        </View>}
      </LinearGradient>
      {four && seat(2, 'top')}
      {seat(1, 'left')}
      {seat(four ? 3 : 2, 'right')}
      {seat(0, 'bottom')}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: 49, height: 70, borderRadius: 6, borderWidth: 1, borderColor: '#a88146', padding: 3, ...goldShadow },
  compactCard: { width: 36, height: 46, padding: 2 },
  compactPip: { fontSize: 15 },
  landscapeHand: { flexGrow: 1, justifyContent: 'center', paddingVertical: spacing.xs, gap: 4 },
  unavailable: { opacity: 0.4 },
  selected: { transform: [{ translateY: -6 }], borderWidth: 2, borderColor: colors.gold },
  rank: { color: colors.ink, fontWeight: '800', fontSize: 13 },
  smallRank: { fontSize: 11 },
  pip: { color: colors.ink, fontFamily: serif, fontSize: 27, textAlign: 'center' },
  red: { color: '#8e1e20' },
  back: { width: 49, height: 70, borderRadius: 6, borderColor: colors.gold, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  smallBack: { width: 16, height: 22, borderWidth: 1, borderRadius: 3 },
  hand: { paddingVertical: spacing.sm, gap: spacing.xs },
  table: { minHeight: 254 },
  compactTable: { minHeight: 211 },
  seat: { position: 'absolute', alignItems: 'center', gap: 4 },
  top: { top: 0, left: '50%', transform: [{ translateX: -22 }], flexDirection: 'row' },
  bottom: { bottom: 0, left: '50%', transform: [{ translateX: -22 }], flexDirection: 'row' },
  left: { top: '39%', left: 0 },
  right: { top: '39%', right: 0 },
  portrait: { borderWidth: 2, borderRadius: 9, padding: 2, ...goldShadow },
  activePortrait: { borderColor: colors.goldLight, shadowColor: colors.gold, shadowOpacity: 0.65 },
  levelBadge: {
    position: 'absolute', left: -4, bottom: -3, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 2, gap: 1, borderWidth: 1, borderRadius: 4,
  },
  levelNumber: { color: colors.ivory, fontSize: 10, fontWeight: '800' },
  seatInfo: { maxWidth: 82, alignItems: 'center', backgroundColor: '#061b14eb', borderRadius: 5, paddingHorizontal: 3 },
  seatName: { color: colors.ivory, fontWeight: '700', fontSize: 12, textAlign: 'center' },
  activeSeat: { color: colors.goldLight },
  team: { color: colors.muted, fontSize: 9, textAlign: 'center' },
  summary: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.xs },
  scores: { flexDirection: 'row', gap: spacing.xs },
  score: { flex: 1 },
  felt: {
    position: 'absolute', top: 36, bottom: 36, left: 36, right: 36,
    borderRadius: 28, borderWidth: 4, borderColor: '#805125', overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center',
  },
  centerTable: { width: '100%', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  played: { flexDirection: 'row', gap: 6, justifyContent: 'center' },
  playedName: { color: colors.ivory, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  trickCard: { gap: 3 },
  leadingFace: { borderWidth: 2, borderColor: '#fff4a5', shadowColor: '#ffc94e', shadowOpacity: 0.95, shadowRadius: 8, elevation: 7 },
  split: { flexDirection: 'row', gap: spacing.sm },
  feltRim: { ...StyleSheet.absoluteFillObject, margin: 2, borderRadius: 22, borderWidth: 1, borderColor: colors.gold },
  dealOrigin: { position: 'absolute', top: '50%', left: '50%' },
  flyingCard: { position: 'absolute', top: -11, left: -8 },
});
