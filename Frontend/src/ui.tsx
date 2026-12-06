import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { Children, useEffect, type ComponentProps, type ReactNode } from 'react';
import {
  ActivityIndicator, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View,
  type ImageSourcePropType, type TextInputProps,
} from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';
import type { CopyKey } from './copy';
import { useCopy } from './state';
import { colors, gradients, goldShadow, motion, serif, sizes, spacing } from './theme';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return <MaterialCommunityIcons name={name} size={size} color={colors.gold} accessible={false} />;
}

export function Texture({ id }: { id: string }) {
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <Pattern id={id} width={9} height={9} patternUnits="userSpaceOnUse">
          <Path d="M0 0L9 9M9 0L0 9" stroke="#d0be83" opacity={0.07} strokeWidth={0.6} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

export function GameBackground({ children, goldFrame = false, backdrop }: {
  children: ReactNode; goldFrame?: boolean; backdrop?: ImageSourcePropType;
}) {
  return (
    <LinearGradient colors={gradients.background} style={styles.fill}>
      {backdrop ? (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Image source={backdrop} resizeMode="cover" accessible={false} style={styles.backdrop} />
          <LinearGradient colors={['#030c07a6', '#030c073d', '#030c07df']} style={StyleSheet.absoluteFill} />
        </View>
      ) : <Texture id="background-weave" />}
      <SafeAreaView style={styles.fill}>
        <View style={styles.fill}>
          {goldFrame && <View pointerEvents="none" style={styles.goldFrame}>
            <View style={styles.goldFrameInner} />
          </View>}
          {children}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

export function KatiLogo({ small = false }: { small?: boolean }) {
  const landscape = useLandscapeLayout();
  return (
    <Image
      source={require('../assets/crest.png')}
      style={[styles.logo, small && styles.smallLogo, landscape && styles.landscapeLogo]}
      resizeMode="contain"
      accessibilityLabel="KATI V"
    />
  );
}

export function Heading({ children }: { children: ReactNode }) {
  return <Text accessibilityRole="header" style={styles.heading}>{children}</Text>;
}

export function Body({ children, center = false, gold = false }: {
  children: ReactNode; center?: boolean; gold?: boolean;
}) {
  return <Text style={[styles.body, center && styles.center, gold && styles.gold]}>{children}</Text>;
}

function Button({ label, onPress, secondary = false, selected, disabled }: {
  label: string; onPress: () => void; secondary?: boolean; selected?: boolean; disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected, disabled }} disabled={disabled}
      onPress={onPress} style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dim]}>
      <LinearGradient colors={secondary ? gradients.burgundy : gradients.gold} style={styles.buttonInner}>
        <Text style={[styles.buttonLabel, secondary && styles.ivory]}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}
export function GoldButton(props: Omit<ComponentProps<typeof Button>, 'secondary'>) {
  return <Button {...props} />;
}
export function BurgundyButton(props: Omit<ComponentProps<typeof Button>, 'secondary'>) {
  return <Button {...props} secondary />;
}

export function ScreenHeader({ title, compact = false }: { title: string; compact?: boolean }) {
  const t = useCopy();
  return (
    <View style={[styles.header, compact && styles.compactHeader]}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('back')} style={styles.iconTouch}
        onPress={() => router.canGoBack() ? router.back() : router.replace('/home')}>
        <Icon name="chevron-left" />
      </Pressable>
      <Text accessibilityRole="header" style={[styles.heading, styles.fill, compact && styles.compactHeading]}>{title}</Text>
      <View style={styles.iconTouch} />
    </View>
  );
}

const tabItems = [
  ['home', 'home-variant-outline'], ['wallet', 'wallet-outline'],
  ['leaderboard', 'podium'], ['profile', 'account-circle-outline'],
] as const;
export function BottomNavigation({ current, compact = false }: { current: CopyKey; compact?: boolean }) {
  const t = useCopy();
  return (
    <View style={styles.tabs}>
      {tabItems.map(([key, icon]) => (
        <Pressable key={key} accessibilityRole="tab" accessibilityLabel={t(key)}
          accessibilityState={{ selected: current === key }} style={[styles.tab, compact && styles.compactTab, current === key && styles.activeTab]}
          onPress={() => { if (current !== key) router.navigate(`/${key}` as Href); }}>
          <Icon name={icon} size={22} />
          <Text style={styles.tabText} numberOfLines={1}>{t(key)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Screen({ title, children, tabs, centered = false, goldFrame = false, wide = false, backdrop }: {
  title?: CopyKey; children: ReactNode; tabs?: CopyKey; centered?: boolean; goldFrame?: boolean; wide?: boolean; backdrop?: ImageSourcePropType;
}) {
  const t = useCopy();
  const landscape = useLandscapeLayout();
  return (
    <GameBackground goldFrame={goldFrame} backdrop={backdrop}>
      {title && <ScreenHeader title={t(title)} compact={landscape} />}
      <ScrollView keyboardShouldPersistTaps="handled" alwaysBounceVertical={false} contentContainerStyle={styles.scroll}>
        <View style={[styles.content, centered && styles.centeredContent, wide && styles.wideContent, landscape && styles.landscapeContent]}>{children}</View>
      </ScrollView>
      {tabs && <BottomNavigation current={tabs} compact={landscape} />}
    </GameBackground>
  );
}

export function useLandscapeLayout() {
  const { width, height } = useWindowDimensions();
  return width > height && width >= 640;
}

export function LayoutColumns({ children, count = 2 }: { children: ReactNode; count?: number }) {
  const landscape = useLandscapeLayout();
  const items = Children.toArray(children);
  if (!landscape) return <View style={styles.layoutGroup}>{items}</View>;
  return <View style={styles.layoutGroup}>
    {Array.from({ length: Math.ceil(items.length / count) }, (_, row) => (
      <View key={row} style={styles.layoutRow}>
        {items.slice(row * count, (row + 1) * count).map((item, index) => (
          <View key={index} style={styles.layoutCell}>{item}</View>
        ))}
      </View>
    ))}
  </View>;
}

export function Panel({ children }: { children: ReactNode }) {
  return <LinearGradient colors={gradients.panel} style={styles.panel}>{children}</LinearGradient>;
}

export function MenuRow({ label, detail, icon, onPress, trailing }: {
  label: string; detail?: string; icon?: IconName; onPress?: () => void; trailing?: ReactNode;
}) {
  const row = (
    <Panel>
      <View style={styles.row}>
        {icon && <Icon name={icon} />}
        <View style={styles.fill}>
          <Text style={styles.rowLabel}>{label}</Text>
          {detail && <Body>{detail}</Body>}
        </View>
        {trailing ?? (onPress && <Icon name="chevron-right" size={18} />)}
      </View>
    </Panel>
  );
  return onPress
    ? <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => pressed && styles.dim}>{row}</Pressable>
    : row;
}

export function Field(props: TextInputProps) {
  return <TextInput {...props} placeholderTextColor={colors.muted} style={styles.field} />;
}

const avatars = [
  require('../assets/avatar-alkeo.png'), require('../assets/avatar-erion.png'),
  require('../assets/avatar-bora.png'), require('../assets/avatar-dritan.png'),
];

export function PlayerAvatar({ variant, size = 44, active = false, square = false }: {
  variant: number; size?: number; active?: boolean; square?: boolean;
}) {
  return (
    <Image source={avatars[variant] ?? avatars[0]} accessible={false}
      style={[styles.avatar, { width: size, height: size, borderRadius: square ? 6 : size / 2 }, active && styles.activeAvatar]} />
  );
}

export function VeagleBalance({ amount }: { amount: number }) {
  return <View style={styles.balance}><Icon name="circle-multiple" size={18} /><Body gold>{amount.toLocaleString()} Veagle</Body></View>;
}

export function ProgressBar({ value, label, duration = motion.reveal }: {
  value: number; label: string; duration?: number;
}) {
  const percent = Math.max(0, Math.min(100, value));
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(percent, { duration, reduceMotion: ReduceMotion.System });
  }, [duration, percent, progress]);
  const fill = useAnimatedStyle(() => ({ width: `${progress.value}%` as const }));
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }} style={styles.progress}>
      <Animated.View style={[styles.progressFill, fill]}>
        <LinearGradient colors={gradients.gold} style={styles.fill} />
      </Animated.View>
    </View>
  );
}

export function AchievementBadge({ label, icon, detail }: { label: string; icon: IconName; detail?: string }) {
  return <MenuRow label={label} icon={icon} detail={detail} trailing={<Icon name="shield-star-outline" size={22} />} />;
}

export function LeaderboardRow({ rank, name, avatar, score }: {
  rank: number; name: string; avatar: number; score: string;
}) {
  return (
    <Panel><View style={styles.row}>
      <Body gold>{rank}.</Body><PlayerAvatar variant={avatar} size={34} />
      <View style={styles.fill}><Body>{name}</Body></View><Body gold>{score}</Body>
    </View></Panel>
  );
}

export function ShopItemCard({ label, icon, onPress }: { label: string; icon: IconName; onPress: () => void }) {
  return <MenuRow label={label} icon={icon} onPress={onPress} />;
}

export function GameModal({ title, children, onClose, primaryAction }: {
  title: string; children: ReactNode; onClose: () => void;
  primaryAction?: { label: string; onPress: () => void };
}) {
  const t = useCopy();
  return (
    <Modal visible transparent animationType="fade" supportedOrientations={['landscape']} onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.scrim} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View accessibilityViewIsModal style={styles.modal}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.modalContent}>
            <Heading>{title}</Heading>{children}
            {primaryAction ? <>
              <GoldButton {...primaryAction} />
              <BurgundyButton label={t('close')} onPress={onClose} />
            </> : <GoldButton label={t('close')} onPress={onClose} />}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function LoadingIndicator({ label }: { label: string }) {
  return <View style={styles.row}><ActivityIndicator color={colors.gold} /><Body>{label}</Body></View>;
}
export function EmptyState({ message }: { message: string }) {
  return <Panel><Body center>{message}</Body></Panel>;
}
export function ErrorState({ message }: { message: string }) {
  return <MenuRow label={message} icon="alert-circle-outline" />;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: { width: '100%', height: '100%' },
  goldFrame: {
    position: 'absolute', top: 4, right: 4, bottom: 4, left: 4,
    borderRadius: 22, borderWidth: 1, borderColor: colors.gold, padding: 3,
  },
  goldFrameInner: { flex: 1, borderRadius: 18, borderWidth: 1, borderColor: colors.goldBorder },
  scroll: { flexGrow: 1, alignItems: 'center', paddingHorizontal: spacing.md },
  content: { width: '100%', maxWidth: sizes.content, flexGrow: 1, gap: spacing.md, paddingVertical: spacing.md },
  centeredContent: { justifyContent: 'center' },
  wideContent: { maxWidth: 1120, paddingVertical: spacing.xs },
  landscapeContent: { maxWidth: 1120, paddingVertical: spacing.xs, gap: spacing.sm },
  layoutGroup: { gap: spacing.xs },
  layoutRow: { flexDirection: 'row', gap: spacing.sm },
  layoutCell: { flex: 1, minWidth: 0 },
  compactHeader: { paddingTop: 0 },
  compactHeading: { fontSize: 23 },
  compactTab: { minHeight: 48, flexDirection: 'row', justifyContent: 'center', gap: spacing.xs },
  logo: { width: '100%', maxWidth: 340, aspectRatio: 1, alignSelf: 'center', borderRadius: 20 },
  smallLogo: { maxWidth: 164 },
  landscapeLogo: { maxWidth: 156 },
  heading: { color: colors.ivory, fontFamily: serif, fontWeight: '700', fontSize: 28, textAlign: 'center' },
  body: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  center: { textAlign: 'center' },
  gold: { color: colors.gold },
  ivory: { color: colors.ivory },
  button: { borderRadius: sizes.radius, borderWidth: 1, borderColor: colors.goldBorder, ...goldShadow },
  buttonInner: { minHeight: sizes.touch, borderRadius: sizes.radius - 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  buttonLabel: { color: colors.ink, fontSize: 15, fontWeight: '800', textAlign: 'center' },
  dim: { opacity: 0.72 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xs, paddingTop: spacing.xs },
  iconTouch: { width: sizes.touch, height: sizes.touch, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', justifyContent: 'center', borderTopWidth: 1, borderColor: colors.goldBorder, backgroundColor: colors.background },
  tab: { flex: 1, maxWidth: 132, minHeight: 56, paddingHorizontal: 3, alignItems: 'center', justifyContent: 'center', gap: 3 },
  activeTab: { backgroundColor: colors.forest },
  tabText: { fontSize: 10, color: colors.ivory },
  panel: { borderRadius: sizes.radius, borderWidth: 1, borderColor: colors.line, padding: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 32 },
  rowLabel: { color: colors.ivory, fontSize: 16, fontWeight: '700' },
  field: { color: colors.ivory, fontSize: 16, paddingHorizontal: spacing.md, minHeight: sizes.touch, borderWidth: 1, borderColor: colors.line, borderRadius: sizes.radius, backgroundColor: colors.emerald },
  avatar: { borderColor: colors.goldBorder, borderWidth: 1, backgroundColor: colors.forest },
  activeAvatar: { borderWidth: 3, borderColor: colors.goldLight },
  balance: { flexDirection: 'row', gap: spacing.xs, alignSelf: 'center', alignItems: 'center', borderWidth: 1, borderColor: colors.goldBorder, backgroundColor: colors.background, borderRadius: 24, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  progress: { height: 12, backgroundColor: colors.line, borderRadius: 8, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 8, overflow: 'hidden' },
  scrim: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000b', padding: spacing.lg },
  modal: { width: '100%', maxWidth: 420, maxHeight: '90%', backgroundColor: colors.emerald, borderWidth: 1, borderColor: colors.goldBorder, borderRadius: sizes.radius },
  modalContent: { padding: spacing.lg, gap: spacing.md },
});
