import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import type { getOnlineTable, OnlineTableId } from './online-table-catalog';
import { colors, serif, spacing } from './theme';
import { Icon, type IconName } from './ui';

const plaques: Record<OnlineTableId, {
  gradient: readonly [string, string]; icon: IconName; corners: number;
}> = {
  berat: { gradient: ['#63411f', '#24160c'], icon: 'arch', corners: 19 },
  shkoder: { gradient: ['#125261', '#0a252a'], icon: 'waves', corners: 22 },
  korce: { gradient: ['#293e64', '#111b35'], icon: 'snowflake', corners: 9 },
  sarande: { gradient: ['#275d57', '#12322e'], icon: 'beach', corners: 25 },
  tirane: { gradient: ['#40304c', '#140e20'], icon: 'city-variant-outline', corners: 5 },
};
const entrance = FadeInDown.duration(350).reduceMotion(ReduceMotion.System);

export function CityPlaque({ table }: { table: NonNullable<ReturnType<typeof getOnlineTable>> }) {
  const { gradient, icon, corners } = plaques[table.id];
  return (
    <Animated.View key={table.id} entering={entrance} accessibilityRole="header" accessible
      accessibilityLabel={`${table.city} · ${table.title}`}>
      <LinearGradient colors={gradient}
        style={[styles.plaque, { borderColor: table.accent, borderRadius: corners }]}>
        <Icon name={icon} size={22} />
        <View style={styles.names}>
          <Text style={[styles.city, { color: table.accent }]}>{table.city}</Text>
          <Text style={styles.room}>{table.title}</Text>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  plaque: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
    borderWidth: 2, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs,
  },
  names: { flexShrink: 1 },
  city: { fontFamily: serif, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  room: { color: colors.ivory, fontSize: 12, fontWeight: '700', textAlign: 'center' },
});
