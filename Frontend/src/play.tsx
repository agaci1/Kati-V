import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { CityPlaque } from './city-plaque';
import { collectedPreview, demoResults, demoTable, samplePlayers } from './demo';
import type { Card, TableView } from './match';
import { createOfflineMatch } from './offline';
import { canEnterOnlineTable, getOnlineTable } from './online-table-catalog';
import { useCopy, useSession } from './state';
import { CardHand, FloorIndicator, GameTable, Scoreboard, type PreviewPhase } from './table';
import { colors, motion, spacing } from './theme';
import { Body, BurgundyButton, GoldButton, Heading, Icon, LeaderboardRow, LayoutColumns, LoadingIndicator, Screen, useLandscapeLayout } from './ui';

function useDemoView() {
  const { overtime, cityTable, onlineFormat } = useLocalSearchParams<{
    overtime?: string; cityTable?: string; onlineFormat?: string;
  }>();
  const { format: sessionFormat, mode, name, avatar } = useSession();
  const format = mode === 'online' ? (onlineFormat === 'teams' ? 'teams' : 'four') : sessionFormat;
  const extra = format === 'teams' && overtime === '1';
  const view = useMemo(() => demoTable(format, { name, avatar }, extra), [format, name, avatar, extra]);
  return { view, extra, cityTable, onlineFormat };
}

function useScoreLabels(view: TableView) {
  const t = useCopy();
  return view.format === 'teams' ? [t('teamA'), t('teamB')] : view.seats.map(({ name }) => name);
}

function TableLayout({ table, hand, children }: { table: ReactNode; hand?: ReactNode; children: ReactNode }) {
  const landscape = useLandscapeLayout();
  return (
    <View style={styles.tableLayout}>
      <View style={[styles.tableMain, landscape && styles.landscapeTable]}>
        <View style={[styles.tableSurface, landscape && styles.landscapeSurface]}>{table}</View>
        <View style={[styles.tableControls, landscape && styles.landscapeControls]}>{children}</View>
      </View>
      {hand}
    </View>
  );
}

export function TableScreen() {
  const { offline, cityTable } = useLocalSearchParams<{ offline?: string; cityTable?: string }>();
  const mode = useSession((state) => state.mode);
  if (mode === 'online' || cityTable) {
    const table = getOnlineTable(cityTable);
    if (mode !== 'online' || !table || !canEnterOnlineTable(table.fee)) {
      return <Redirect href="/online-tables" />;
    }
    return <DemoTableScreen />;
  }
  return offline === '1' ? <OfflineTable /> : <DemoTableScreen />;
}

function DemoTableScreen() {
  const { view } = useDemoView();
  return <TablePreview key={`${view.format}-${view.floor}`} view={view} />;
}

function OfflineTable() {
  const t = useCopy();
  const { format, name, avatar } = useSession();
  const [match] = useState(() => createOfflineMatch(format, Array.from(
    { length: format === 'three' ? 3 : 4 },
    (_, seat) => ({
      id: `p${seat}`,
      name: seat === 0 ? name : `${t('localPlayer')} ${seat + 1}`,
      avatar: seat === 0 ? avatar : seat,
    }),
  )));
  const [snapshot, setSnapshot] = useState(match.getView);
  const { view, phase, revision, deckSize, legal, lastTrick, floorScores, winner, overtimeRequired } = snapshot;
  const labels = useScoreLabels(view);
  const [selection, setSelection] = useState<{ revision: number; card: Card } | null>(null);
  const selectedCard = selection?.revision === revision ? selection.card : null;
  const submit = (command: Parameters<typeof match.submit>[1]) => {
    if (match.getView().revision === revision) setSnapshot(match.submit(revision, command));
  };
  const continueMatch = () => submit({ type: 'continue' });

  if (winner !== undefined) {
    const rows = labels.map((label, index) => ({
      label, score: view.scores[index], avatar: view.seats[index].avatar,
    })).sort((a, b) => b.score - a.score);
    return (
      <Screen title="matchResults">
        <Heading>{t('matchWinner')} · {labels[winner]}</Heading>
        <LayoutColumns>
          {rows.map((row, index) => (
            <LeaderboardRow key={index} rank={1 + rows.findIndex(({ score }) => score === row.score)}
              name={row.label} avatar={row.avatar} score={String(row.score)} />
          ))}
        </LayoutColumns>
        <LayoutColumns>
          <GoldButton label={t('replay')} onPress={() => router.dismissTo('/config')} />
          <BurgundyButton label={t('home')} onPress={() => router.dismissTo('/home')} />
        </LayoutColumns>
      </Screen>
    );
  }

  if (phase === 'floor') {
    return (
      <Screen title="floorResults">
        <Heading>{t('floor')} {view.floor}</Heading>
        <LayoutColumns>
          <View><Body gold>{t('floorPoints')}</Body><Scoreboard labels={labels} scores={floorScores} /></View>
          <View><Body gold>{t('cumulative')}</Body><Scoreboard labels={labels} scores={view.scores} /></View>
        </LayoutColumns>
        {overtimeRequired && <Body>{t('overtimeBody')}</Body>}
        <GoldButton label={t(overtimeRequired ? 'overtime' : view.floor >= 5 ? 'matchResults' : 'next')}
          onPress={continueMatch} />
      </Screen>
    );
  }

  const actor = view.seats[view.turnSeat].name;
  const summary = <>
    <FloorIndicator view={view} />
    <Scoreboard labels={labels} scores={view.scores} />
  </>;
  return (
    <Screen title="table" wide>
      {phase === 'cut' ? (
        <OfflineCut key={view.floor} view={view} deckSize={deckSize} onCut={(split) => submit({ type: 'cut', split })}>
          {summary}
        </OfflineCut>
      ) : (
        <TableLayout table={<GameTable view={view} phase={phase === 'trick' ? 'collect' : 'hand'}
          played={view.played} onCut={() => {}} live />}
          hand={phase === 'play' && <CardHand key={revision} cards={view.hand}
            canPlay={(card) => legal.some(({ rank, suit }) => rank === card.rank && suit === card.suit)}
            onSelect={(card) => setSelection(card ? { revision, card } : null)} />}>
          {summary}
          {phase === 'handoff' && <>
            <Body gold>{t('handoff')} {actor}</Body>
            <GoldButton label={t('revealHand')} onPress={() => submit({ type: 'reveal' })} />
          </>}
          {phase === 'play' && <>
            <Body gold>{t('turn')} · {actor}</Body>
            {legal.length < view.hand.length && <Body>{t('followSuit')}</Body>}
            <GoldButton label={t('playCard')} disabled={!selectedCard}
              onPress={() => { if (selectedCard) submit({ type: 'play', card: selectedCard }); }} />
          </>}
          {lastTrick && <>
            <Body gold>{t('trickWinner')} · {view.seats[lastTrick.winner].name} ({lastTrick.points})</Body>
            <GoldButton label={t('next')} onPress={continueMatch} />
          </>}
        </TableLayout>
      )}
    </Screen>
  );
}

function OfflineCut({ view, deckSize, onCut, children }: {
  view: TableView; deckSize: number; onCut: (split: number) => void; children: ReactNode;
}) {
  const t = useCopy();
  const [input, setInput] = useState(String(Math.floor(deckSize / 2)));
  const split = Number(input);
  const valid = /^\d+$/.test(input) && split > 0 && split < deckSize;
  const cut = () => { if (valid) onCut(split); };
  const label = `${t('cutPosition')} (1–${deckSize - 1})`;
  return (
    <TableLayout table={<GameTable view={view} phase="cut" played={view.played} onCut={cut} live />}>
      {children}
      <Body gold>{t('cutter')} · {view.seats[view.cutterSeat].name}</Body>
      <Body>{label}</Body>
      <LayoutColumns>
        <TextInput accessibilityLabel={label} keyboardType="number-pad" maxLength={2}
          value={input} onChangeText={setInput} style={styles.cutInput} />
        <GoldButton label={t('cut')} onPress={cut} disabled={!valid} />
      </LayoutColumns>
    </TableLayout>
  );
}

const previewTransitions: Partial<Record<PreviewPhase, readonly [PreviewPhase, number]>> = {
  splitting: ['deal', motion.cut],
  deal: ['hand', motion.deal],
  collect: ['collected', motion.collect],
};

function TablePreview({ view }: { view: TableView }) {
  const { cityTable, onlineFormat } = useLocalSearchParams<{ cityTable?: string; onlineFormat?: string }>();
  const table = getOnlineTable(cityTable);
  const [phase, setPhase] = useState<PreviewPhase>('cut');
  const t = useCopy();
  const labels = useScoreLabels(view);
  useEffect(() => {
    const transition = previewTransitions[phase];
    if (!transition) return;
    const [next, duration] = transition;
    const timer = setTimeout(() => setPhase(next), duration);
    return () => clearTimeout(timer);
  }, [phase]);
  const played = phase === 'collect' ? collectedPreview(view) : view.played;
  return (
    <Screen title="table" wide backdrop={table?.image}>
      <TableLayout table={<GameTable view={view} phase={phase} played={played}
        levels={samplePlayers.map(({ level }) => level)} onCut={() => setPhase('splitting')} />}
        hand={phase === 'hand' && <CardHand cards={view.hand} />}>
        {table && <CityPlaque table={table} />}
        <Body center>{t('preview')}</Body>
        {view.floor > 5 && <Body center gold>{t('overtimeBody')}</Body>}
        <FloorIndicator view={view} />
        <Scoreboard labels={labels} scores={view.scores} />
        {phase === 'cut' && <>
          <Body>{t('cutter')} · {view.seats[view.cutterSeat].name}</Body>
          <GoldButton label={t('cut')} onPress={() => setPhase('splitting')} />
        </>}
        {phase === 'splitting' && <LoadingIndicator label={t('cutting')} />}
        {phase === 'deal' && <>
          <LoadingIndicator label={t('dealing')} />
          <Body>{t('recipient')} · {view.seats[view.firstRecipient].name}</Body>
        </>}
        {phase === 'hand' && <>
          <Body gold>{t('turn')} · {view.seats[view.turnSeat].name}</Body>
          <BurgundyButton label={t('showTrick')} onPress={() => setPhase('collect')} />
        </>}
        {phase === 'collect' && <LoadingIndicator label={t('collect')} />}
        {phase === 'collected' && <GoldButton label={t(view.floor > 5 ? 'floorResults' : 'sampleFloorResults')} onPress={() => router.push({
          pathname: '/floor-results', params: { overtime: view.floor > 5 ? '1' : '0', cityTable, onlineFormat },
        })} />}
      </TableLayout>
    </Screen>
  );
}

export function FloorResultsScreen() {
  const { view, extra, cityTable, onlineFormat } = useDemoView();
  const t = useCopy();
  const labels = useScoreLabels(view);
  const tie = view.format === 'teams' && !extra;
  return (
    <Screen title="floorResults">
      <View style={styles.emblem}><Icon name="crown-outline" size={40} /></View>
      <Heading>{t('floor')} {extra ? 6 : 5}</Heading>
      <Body center>{t('preview')} · {t('cumulative')}</Body>
      <Scoreboard labels={labels} scores={demoResults(view.format, extra)} />
      {tie && <Body center gold>{t('overtimeBody')}</Body>}
      <GoldButton label={t(tie ? 'overtime' : 'matchResults')} onPress={() => {
        if (tie) router.push({ pathname: '/table', params: { overtime: '1', cityTable, onlineFormat } });
        else router.push({ pathname: '/match-results', params: { overtime: extra ? '1' : '0', cityTable, onlineFormat } });
      }} />
    </Screen>
  );
}

export function MatchResultsScreen() {
  const { view, cityTable, onlineFormat } = useDemoView();
  const t = useCopy();
  const labels = useScoreLabels(view);
  const rows = demoResults(view.format, view.format === 'teams').map((score, index) => ({
    score, name: labels[index], avatar: view.seats[index].avatar,
  })).sort((a, b) => b.score - a.score);
  return (
    <Screen title="matchResults">
      <Animated.View entering={FadeInDown.duration(motion.reveal).reduceMotion(ReduceMotion.System)} style={styles.emblem}>
        <Icon name="trophy-award" size={40} /><Heading>{t('victory')}</Heading>
        <Body center gold>{t('demoWinner')} · {rows[0].name}</Body>
      </Animated.View>
      <LayoutColumns>
        {rows.map(({ name, avatar, score }, index) => (
          <LeaderboardRow key={index} rank={index + 1} name={name} avatar={avatar} score={String(score)} />
        ))}
      </LayoutColumns>
      <LayoutColumns>
        <GoldButton label={t('replay')} onPress={() => router.dismissTo({
          pathname: '/config', params: { cityTable, onlineFormat },
        })} />
        <BurgundyButton label={t('home')} onPress={() => router.dismissTo('/home')} />
      </LayoutColumns>
    </Screen>
  );
}
const styles = StyleSheet.create({
  tableLayout: { gap: spacing.xs },
  tableMain: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  tableSurface: { flexGrow: 3, flexBasis: 380, minWidth: 0, maxWidth: '100%' },
  tableControls: { flexGrow: 1, flexBasis: 190, minWidth: 0, maxWidth: '100%', gap: spacing.xs },
  landscapeTable: { flexWrap: 'nowrap' },
  landscapeSurface: { flex: 1.35, flexBasis: 0 },
  landscapeControls: { flex: 1, flexBasis: 0 },
  emblem: { alignItems: 'center', gap: spacing.sm },
  cutInput: { color: colors.ivory, borderColor: colors.goldBorder, borderWidth: 1,
    borderRadius: 8, padding: spacing.sm, minHeight: 44 },
});
