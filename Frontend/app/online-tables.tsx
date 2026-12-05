import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { ImageBackground, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { demoBalance } from '../src/demo';
import { canEnterOnlineTable, onlineTables } from '../src/online-table-catalog';
import { useCopy, useSession } from '../src/state';
import { Body, GameModal, Icon, Screen, useLandscapeLayout, VeagleBalance } from '../src/ui';

export default function OnlineTablesScreen() {
  const t = useCopy();
  const landscape = useLandscapeLayout();
  const { fontScale } = useWindowDimensions();
  const singleRow = landscape && fontScale <= 1.2;
  const update = useSession((state) => state.update);
  const [blockedFee, setBlockedFee] = useState<number>();

  return (
    <Screen title="chooseOnlineTable" wide>
      <View style={styles.summary}>
        <Body>{t('exampleTableFees')}</Body>
        <VeagleBalance amount={demoBalance} />
      </View>
      <View style={[styles.grid, singleRow && styles.landscapeGrid]}>
        {onlineTables.map(({ id, city, title, detail, fee, accent, image }) => {
          const affordable = canEnterOnlineTable(fee);
          const feeLabel = `${t('entryFee')} ${fee} VE`;
          const activeLabel = `${t('activePlayers')} · ${t('liveCountUnavailable')}`;
          return (
            <Pressable key={id} accessibilityRole="button"
              accessibilityLabel={`${city} ${title}, ${feeLabel}, ${activeLabel}`}
              accessibilityHint={affordable ? undefined : t('insufficientTableBalance')}
              onPress={() => {
                if (!affordable) {
                  setBlockedFee(fee);
                  return;
                }
                update({ mode: 'online' });
                router.push({ pathname: '/config', params: { cityTable: id } });
              }}
              style={({ pressed }) => [styles.card, singleRow && styles.landscapeCard, { borderColor: accent }, pressed && styles.pressed]}>
              <ImageBackground source={image} style={[styles.art, landscape && styles.landscapeArt]}>
                <LinearGradient colors={['#100a13d9', '#100a1329', '#100a13f5']}
                  locations={[0, 0.48, 1]} style={[styles.overlay, landscape && styles.landscapePadding]}>
                  <View>
                    <Text style={styles.city}>{city}</Text>
                    <Text style={[styles.title, landscape && styles.landscapeTitle, { color: accent }]}>{title}</Text>
                  </View>
                  <Text style={styles.detail}>{t(detail)}</Text>
                </LinearGradient>
              </ImageBackground>
              <View style={[styles.stats, landscape && styles.landscapePadding]}>
                <View style={styles.statLabels}>
                  <Text style={[styles.fee, { color: accent }]}>{feeLabel}</Text>
                  <Text style={styles.active}>{activeLabel}</Text>
                </View>
                <Icon name={affordable ? 'chevron-right' : 'lock-outline'} size={landscape ? 14 : 22} />
              </View>
            </Pressable>
          );
        })}
      </View>
      {blockedFee !== undefined && <GameModal title={t('insufficientTableBalance')} onClose={() => setBlockedFee(undefined)}>
        <Body>{t('insufficientTableBalanceBody')}</Body>
        <Body gold>{t('entryFee')} · {blockedFee} VE</Body>
        <VeagleBalance amount={demoBalance} />
      </GameModal>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    flexBasis: '30%', flexGrow: 1, minWidth: 215, maxWidth: '100%',
    borderWidth: 1, borderRadius: 14, overflow: 'hidden', backgroundColor: '#16101a',
  },
  landscapeGrid: { flexWrap: 'nowrap', gap: 6 },
  landscapeCard: { flexBasis: 0, minWidth: 0 },
  landscapeArt: { aspectRatio: undefined, minHeight: 148 },
  landscapePadding: { padding: 7 },
  landscapeTitle: { fontSize: 20 },
  pressed: { opacity: 0.8 },
  art: { minHeight: 146, aspectRatio: 1.9, width: '100%' },
  overlay: { flex: 1, justifyContent: 'space-between', padding: 12 },
  city: { color: '#fff6e9', fontSize: 15, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 2 },
  title: { fontFamily: 'serif', fontSize: 25, fontWeight: '700', textShadowColor: '#08050a', textShadowRadius: 6, textShadowOffset: { width: 0, height: 2 } },
  detail: { color: '#fff6e9', fontSize: 13, fontWeight: '600' },
  stats: { flexDirection: 'row', gap: 4, alignItems: 'center', padding: 10 },
  statLabels: { flex: 1, gap: 4 },
  fee: { fontSize: 15, fontWeight: '800' },
  active: { color: '#ede0ed', fontSize: 12 },
});
