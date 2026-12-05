import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router, useFocusEffect, useLocalSearchParams, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, ReduceMotion } from 'react-native-reanimated';
import { demoBalance, demoExperience, samplePlayers } from './demo';
import { canEnterOnlineTable, getOnlineTable, onlineFormats } from './online-table-catalog';
import { useCopy, useSession, type GameMode } from './state';
import { colors, gradients, motion, sizes, spacing } from './theme';
import {
  Body, BurgundyButton, Field, GameModal, GoldButton, Heading, Icon, type IconName,
  KatiLogo, LayoutColumns, LoadingIndicator, MenuRow, Panel, PlayerAvatar, ProgressBar, Screen, useLandscapeLayout, VeagleBalance,
} from './ui';

export function SplashScreen() {
  const t = useCopy();
  useEffect(() => {
    const timer = setTimeout(() => router.replace('/welcome'), motion.splash);
    return () => clearTimeout(timer);
  }, []);
  return (
    <Screen centered>
      <Animated.View entering={FadeInDown.duration(600).reduceMotion(ReduceMotion.System)} style={styles.group}>
        <KatiLogo />
        <ProgressBar value={100} label={t('loading')} duration={motion.splash} />
        <View style={styles.center}><LoadingIndicator label={t('loading')} /></View>
      </Animated.View>
    </Screen>
  );
}

const intro = ['onboarding1', 'onboarding2', 'onboarding3'] as const;
const tipInterval = 4500;
const tipFadeIn = FadeIn.duration(motion.reveal).reduceMotion(ReduceMotion.System);
const tipFadeOut = FadeOut.duration(motion.reveal).reduceMotion(ReduceMotion.System);

export function WelcomeScreen() {
  const [step, setStep] = useState(0);
  const t = useCopy();
  useFocusEffect(useCallback(() => {
    const timer = setInterval(() => setStep((current) => (current + 1) % intro.length), tipInterval);
    return () => clearInterval(timer);
  }, []));

  return (
    <Screen centered goldFrame>
      <LayoutColumns>
        <KatiLogo />
        <View style={styles.group}>
          <Body center>{t('welcome')}</Body>
          <Heading>KATI V</Heading>
          <View style={styles.tipArea}>
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.tipSizer}>
              <Body center>{t(intro[step])}</Body>
            </View>
            <Animated.View key={intro[step]} entering={tipFadeIn} exiting={tipFadeOut} style={styles.tip}>
              <Body center>{t(intro[step])}</Body>
            </Animated.View>
        </View>
        <View style={styles.dots} accessible accessibilityLabel={`${step + 1} / ${intro.length}`}>
          {intro.map((key, index) => <View key={key} style={[styles.dot, index === step && styles.litDot]} />)}
        </View>
        <BurgundyButton label={t('next')} onPress={() => router.push('/auth')} />
        </View>
      </LayoutColumns>
    </Screen>
  );
}

export function AuthScreen() {
  const t = useCopy();
  const [panel, setPanel] = useState<'signIn' | 'register' | null>(null);
  const name = useSession((state) => state.name);
  const update = useSession((state) => state.update);
  const [draft, setDraft] = useState(name);
  const [registrationName, setRegistrationName] = useState('');
  const enterDemo = (playerName: string) => {
    update({ name: playerName.trim() || draft.trim() || name });
    setPanel(null);
    router.replace('/home');
  };
  return (
    <Screen title="auth" centered>
      <LayoutColumns>
        <KatiLogo small />
        <View style={styles.group}>
          <Body center>{t('authDemo')}</Body>
          <Field value={draft} onChangeText={setDraft} placeholder={t('name')} accessibilityLabel={t('name')}
            autoCapitalize="words" maxLength={20} />
          <GoldButton label={t('signIn')} onPress={() => setPanel('signIn')} />
          <BurgundyButton label={t('register')} onPress={() => {
            setRegistrationName('');
            setPanel('register');
          }} />
          <MenuRow label={t('guest')} icon="account-outline" onPress={() => enterDemo(draft)} />
        </View>
      </LayoutColumns>
      {panel && <GameModal title={t(panel)} onClose={() => setPanel(null)} primaryAction={{
        label: t('next'), onPress: () => enterDemo(panel === 'register' ? registrationName : draft),
      }}>
        <Body>{t('sampleCredentials')} {t('service')}</Body>
        {panel === 'register' && <Field value={registrationName} onChangeText={setRegistrationName}
          placeholder={t('name')} accessibilityLabel={t('name')} autoCapitalize="words" maxLength={20} />}
        <Field placeholder={t('email')} accessibilityLabel={t('email')} keyboardType="email-address"
          autoComplete="off" autoCapitalize="none" />
        <Field placeholder={t('password')} accessibilityLabel={t('password')} secureTextEntry autoComplete="off" />
      </GameModal>}
    </Screen>
  );
}

export function ProfileScreen() {
  const t = useCopy();
  const { name, avatar, update } = useSession();
  const [draft, setDraft] = useState(name);
  const [panel, setPanel] = useState<'avatar' | 'cardsTables' | null>(null);
  return (
    <Screen title="profile" tabs="profile">
      <LayoutColumns>
        <View style={styles.group}>
          <View style={styles.center}><PlayerAvatar variant={avatar} size={94} /><Heading>{name}</Heading></View>
          <MenuRow label={`${t('level')} ${demoExperience.level}`} detail={t('preview')} icon="shield-star"
            onPress={() => router.push('/progression')} />
        </View>
        <View style={styles.group}>
          <Field value={draft} onChangeText={setDraft} placeholder={t('name')} accessibilityLabel={t('name')} maxLength={20} />
          <GoldButton label={t('save')} disabled={!draft.trim() || draft.trim() === name}
            onPress={() => update({ name: draft.trim() })} />
          <MenuRow label={t('avatar')} icon="account-edit-outline" onPress={() => setPanel('avatar')} />
          <MenuRow label={t('cardsTables')} icon="cards-outline" onPress={() => setPanel('cardsTables')} />
          <MenuRow label={t('settings')} icon="cog-outline" onPress={() => router.push('/settings')} />
        </View>
      </LayoutColumns>
      {panel && <GameModal title={t(panel)} onClose={() => setPanel(null)}>
        {panel === 'avatar' ? <View style={styles.avatarChoices}>
          {samplePlayers.map((player) => <Pressable key={player.id} accessibilityRole="button"
            accessibilityLabel={player.name} accessibilityState={{ selected: player.avatar === avatar }}
            onPress={() => update({ avatar: player.avatar })}>
            <PlayerAvatar variant={player.avatar} size={54} active={player.avatar === avatar} />
          </Pressable>)}
        </View> : <MenuRow label={t('wallet')} icon="wallet-outline" onPress={() => {
          setPanel(null);
          router.push('/wallet');
        }} />}
      </GameModal>}
    </Screen>
  );
}

const homeTiles = [
  ['play', 'cards-playing-outline', '/modes', ['#612821', '#321212']],
  ['online', 'earth', '/online-tables', ['#254f2c', '#112c1b']],
  ['friends', 'account-group-outline', '/friends', ['#174957', '#0e2835']],
  ['ai', 'robot-outline', '/config', ['#58302a', '#2c1726']],
  ['tournaments', 'trophy-outline', '/tournaments', ['#544021', '#2c2514']],
  ['challenges', 'medal-outline', '/challenges', ['#46365c', '#251d31']],
] as const;
export function HomeScreen() {
  const t = useCopy();
  const landscape = useLandscapeLayout();
  const update = useSession((state) => state.update);
  return (
    <Screen tabs="home">
      <View style={styles.homeHeader}>
        <VeagleBalance amount={demoBalance} />
        {landscape && <Heading>{t('home')}</Heading>}
        <Pressable accessibilityRole="button" accessibilityLabel={t('settings')} style={styles.iconButton}
          onPress={() => router.push('/settings')}><Icon name="cog-outline" /></Pressable>
      </View>
      {!landscape && <Heading>{t('home')}</Heading>}
      <View style={styles.grid}>
        {homeTiles.map(([key, icon, path, gradient]) => (
          <Pressable key={key} accessibilityRole="button" style={({ pressed }) => [styles.tile, landscape && styles.landscapeTile, pressed && styles.pressed]}
            onPress={() => {
              if (key === 'online' || key === 'ai') update({ mode: key });
              router.push(path);
            }}>
            <LinearGradient colors={gradient} style={[styles.tileInner, landscape && styles.landscapeTileInner]}>
              <Icon name={icon} size={32} /><Text style={styles.tileLabel}>{t(key)}</Text>
            </LinearGradient>
          </Pressable>
        ))}
      </View>
      <LayoutColumns>
        <MenuRow label={t('progression')} icon="shield-star-outline" onPress={() => router.push('/progression')} />
        <MenuRow label={t('help')} icon="book-open-page-variant-outline" onPress={() => router.push('/help')} />
      </LayoutColumns>
    </Screen>
  );
}

const modes: readonly [GameMode, IconName][] = [
  ['offline', 'cards-outline'], ['online', 'earth'], ['ai', 'robot-outline'], ['practice', 'school-outline'],
];
export function ModeScreen() {
  const t = useCopy();
  const update = useSession((state) => state.update);
  return (
    <Screen title="modes" centered>
      <LayoutColumns>
        {modes.map(([mode, icon]) => <MenuRow key={mode} label={t(mode)} icon={icon}
          onPress={() => { update({ mode }); router.push(mode === 'online' ? '/online-tables' : '/config'); }} />)}
      </LayoutColumns>
    </Screen>
  );
}

const formats = ['three', 'four', 'teams'] as const;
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
    <Screen title="config" centered>
      <Heading>{selectedTable ? `${selectedTable.city} ${selectedTable.title}` : t(mode)}</Heading>
      {selectedTable && <Body center>{t('onlineFourSeats')}</Body>}
      <Panel><View style={styles.group}>
        <Body gold>{t('format')}</Body>
        <LayoutColumns count={availableFormats.length}>
          {availableFormats.map((option) => {
            const Choice = selectedFormat === option ? GoldButton : BurgundyButton;
            const label = selectedTable ? t(option === 'teams' ? 'onlineTeams' : 'onlineSingles') : t(option);
            return <Choice key={option} label={label} selected={selectedFormat === option}
              onPress={() => {
                if (selectedTable && option !== 'three') setTableFormat(option);
                else update({ format: option });
              }} />;
          })}
        </LayoutColumns>
      </View></Panel>
      {mode !== 'offline' && <Body center>{t('preview')} · {t('service')}</Body>}
      <GoldButton label={t(mode === 'offline' ? 'startOffline' : 'start')} onPress={() => {
        if (mode === 'offline') router.push({ pathname: '/table', params: { offline: '1' } });
        else if (selectedTable) {
          router.push({ pathname: '/table', params: { cityTable: selectedTable.id, onlineFormat: tableFormat } });
        }
        else router.push('/table');
      }} />
    </Screen>
  );
}

export function MissingScreen() {
  const t = useCopy();
  return <Screen centered><Heading>{t('notFound')}</Heading>
    <GoldButton label={t('home')} onPress={() => router.replace('/home')} /></Screen>;
}

export function go(path: Href) {
  return () => router.push(path);
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  center: { alignItems: 'center', gap: spacing.sm },
  tipArea: { minHeight: 44, justifyContent: 'center' },
  tipSizer: { opacity: 0 },
  tip: { ...StyleSheet.absoluteFillObject, justifyContent: 'center' },
  dots: { flexDirection: 'row', alignSelf: 'center', gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line },
  litDot: { backgroundColor: colors.gold },
  avatarChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  homeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconButton: { minWidth: sizes.touch, minHeight: sizes.touch, justifyContent: 'center', alignItems: 'center', borderRadius: sizes.radius, borderWidth: 1, borderColor: colors.line, backgroundColor: gradients.panel[0] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm },
  tile: { width: '48.5%', borderColor: colors.goldBorder, borderWidth: 1, borderRadius: sizes.radius, overflow: 'hidden' },
  landscapeTile: { width: '32%' },
  landscapeTileInner: { minHeight: 76 },
  tileInner: { minHeight: 108, alignItems: 'center', justifyContent: 'center', gap: spacing.xs, padding: spacing.sm },
  tileLabel: { color: colors.ivory, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  pressed: { opacity: 0.72 },
});
