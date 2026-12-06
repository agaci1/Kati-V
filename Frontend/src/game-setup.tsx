import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { CardCarousel, HorizontalCards, type GalleryCard } from './card-carousel';
import { modesEventsArt } from './modes-events-art';
import { canEnterOnlineTable, getOnlineTable, onlineFormats } from './online-table-catalog';
import { useCopy, useSession, type GameMode, type TableFormat } from './state';
import { colors, goldShadow, gradients, serif, spacing } from './theme';
import { Body, GoldButton, Heading, Icon, Screen } from './ui';

const modeCards = [
  { title: 'offline', detail: 'offlineModeDetail', art: 0, palette: ['#59231d', '#260b0c'] },
  { title: 'online', detail: 'onlineTile', art: 1, palette: ['#144632', '#062318'] },
  { title: 'ai', detail: 'aiModeDetail', art: 2, palette: ['#4d305c', '#25142e'] },
  { title: 'practice', detail: 'practiceModeDetail', art: 3, palette: ['#234a64', '#111f34'] },
] as const satisfies readonly (GalleryCard & { title: GameMode })[];

export function ModeScreen() {
  const update = useSession((state) => state.update);
  return (
    <Screen title="modes" wide centered>
      <CardCarousel items={modeCards} atlas={modesEventsArt} onSelect={({ title: mode }) => {
        update({ mode });
        router.push(mode === 'online' ? '/online-tables' : '/config');
      }} />
    </Screen>
  );
}

const formats = ['three', 'four', 'teams'] as const;
const seatLayouts: Record<TableFormat, readonly ViewStyle[]> = {
  three: [{ top: 0, left: 56 }, { bottom: 2, left: 23 }, { bottom: 2, right: 23 }],
  four: [{ top: 0, left: 56 }, { top: 26, right: 7 }, { bottom: 0, left: 56 }, { top: 26, left: 7 }],
  teams: [{ top: 0, left: 56 }, { top: 26, right: 7 }, { bottom: 0, left: 56 }, { top: 26, left: 7 }],
};

function FormatCard({ format, width, selected, label, onPress }: {
  format: TableFormat; width: number; selected: boolean; label: string; onPress: () => void;
}) {
  const t = useCopy();
  const detail = t(format === 'teams' ? 'oppositeTeamsDetail' : 'freeForAllDetail');
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityHint={detail}
      accessibilityState={{ selected }} onPress={onPress}
      style={({ pressed }) => [styles.formatCard, { width }, selected && styles.selected, pressed && styles.pressed]}
    >
      <LinearGradient colors={selected ? ['#28563b', '#101f15'] : gradients.panel} style={styles.formatFace}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.diagram}>
          <LinearGradient colors={gradients.felt} style={styles.felt}>
            <Text style={styles.suit}>♠</Text>
          </LinearGradient>
          {seatLayouts[format].map((position, index) => (
            <View key={index} style={[styles.seat, position, format === 'teams' && index % 2 === 1 && styles.otherTeam]} />
          ))}
        </View>
        <Text style={styles.label}>{label}</Text>
        <Body center>{detail}</Body>
        {selected && <View style={styles.check}><Icon name="check-circle" size={20} /></View>}
      </LinearGradient>
    </Pressable>
  );
}

export function ConfigurationScreen() {
  const t = useCopy();
  const { format, mode, update } = useSession();
  const { cityTable, onlineFormat } = useLocalSearchParams<{ cityTable?: string; onlineFormat?: string }>();
  const [tableFormat, setTableFormat] = useState<(typeof onlineFormats)[number]>(onlineFormat === 'teams' ? 'teams' : 'four');
  const selectedTable = mode === 'online' ? getOnlineTable(cityTable) : undefined;
  if (mode === 'online' && (!selectedTable || !canEnterOnlineTable(selectedTable.fee))) {
    return <Redirect href="/online-tables" />;
  }
  const availableFormats = selectedTable ? onlineFormats : formats;
  const selectedFormat = selectedTable ? tableFormat : format;

  return (
    <Screen title="config" wide centered>
      <LinearGradient colors={gradients.panel} style={styles.modeHeader}>
        <Heading>{selectedTable ? `${selectedTable.city} ${selectedTable.title}` : t(mode)}</Heading>
        {selectedTable && <Body center>{t('onlineFourSeats')}</Body>}
        {mode !== 'offline' && <Body center>{t('preview')} · {t('service')}</Body>}
      </LinearGradient>
      <Body center gold>{t('format')}</Body>
      <HorizontalCards count={availableFormats.length} renderCards={(width) => availableFormats.map((option) => (
        <FormatCard key={option} format={option} width={width} selected={selectedFormat === option}
          label={selectedTable ? t(option === 'teams' ? 'onlineTeams' : 'onlineSingles') : t(option)}
          onPress={() => {
            if (!selectedTable) update({ format: option });
            else if (option !== 'three') setTableFormat(option);
          }} />
      ))} />
      <View style={styles.start}>
        <GoldButton label={t(mode === 'offline' ? 'startOffline' : 'start')} onPress={() => {
          if (mode === 'offline') router.push({ pathname: '/table', params: { offline: '1' } });
          else if (selectedTable) router.push({ pathname: '/table', params: { cityTable: selectedTable.id, onlineFormat: tableFormat } });
          else router.push('/table');
        }} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  modeHeader: {
    paddingVertical: spacing.xs, paddingHorizontal: spacing.sm, gap: spacing.xs,
    borderRadius: 16, borderWidth: 1, borderColor: colors.goldBorder,
  },
  formatCard: { ...goldShadow, borderRadius: 15, borderWidth: 2, borderColor: colors.goldBorder, padding: 1 },
  selected: { borderColor: colors.goldLight },
  pressed: { opacity: 0.8 },
  formatFace: { flex: 1, padding: spacing.xs, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  diagram: { width: 128, height: 66, justifyContent: 'center', alignItems: 'center' },
  felt: {
    width: 84, height: 41, borderRadius: 23, borderWidth: 2, borderColor: colors.goldBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  suit: { color: colors.goldLight, fontSize: 18 },
  seat: { position: 'absolute', width: 16, height: 14, borderRadius: 5, backgroundColor: '#a94741', borderWidth: 1, borderColor: colors.gold },
  otherTeam: { backgroundColor: '#3e86bd' },
  check: { position: 'absolute', right: spacing.xs, top: spacing.xs },
  label: { color: colors.goldLight, fontFamily: serif, fontWeight: '700', fontSize: 20, textAlign: 'center' },
  start: { width: '100%', maxWidth: 360, alignSelf: 'center' },
});
