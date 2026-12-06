import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { demoExperience, samplePlayers } from './demo';
import { IntroLayout } from './intro-layout';
import { useCopy, useSession } from './state';
import { colors, goldShadow, gradients, motion, spacing } from './theme';
import {
  Body, BurgundyButton, Field, GameModal, GoldButton, Heading,
  KatiLogo, LayoutColumns, LoadingIndicator, MenuRow, PlayerAvatar, ProgressBar, Screen,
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
    <>
      <IntroLayout onBack={() => router.canGoBack() ? router.back() : router.replace('/welcome')}>
        <View style={styles.group}>
          <Heading>{t('auth')}</Heading>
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
      </IntroLayout>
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
    </>
  );
}

export function ProfileScreen() {
  const t = useCopy();
  const { name, avatar, update } = useSession();
  const [draft, setDraft] = useState(name);
  const [panel, setPanel] = useState<'avatar' | 'cardsTables' | null>(null);
  return (
    <Screen title="profile" tabs="profile" wide centered>
      <LayoutColumns>
        <View style={styles.group}>
          <LinearGradient colors={['#21543c', '#091e17']} style={styles.profileCard}>
            <View style={styles.avatarFrame}><PlayerAvatar variant={avatar} size={88} /></View>
            <Heading>{name}</Heading>
            <View style={styles.profileLevel}>
              <MenuRow label={`${t('level')} ${demoExperience.level}`} detail={t('preview')} icon="shield-star"
                onPress={() => router.push('/progression')} />
            </View>
          </LinearGradient>
        </View>
        <View style={styles.group}>
          <LinearGradient colors={gradients.panel} style={styles.profileEditor}>
            <Body gold>{t('name')}</Body>
            <Field value={draft} onChangeText={setDraft} placeholder={t('name')} accessibilityLabel={t('name')} maxLength={20} />
            <GoldButton label={t('save')} disabled={!draft.trim() || draft.trim() === name}
              onPress={() => update({ name: draft.trim() })} />
          </LinearGradient>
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
  profileCard: {
    ...goldShadow, alignItems: 'center', gap: spacing.sm, padding: spacing.md,
    borderWidth: 1, borderColor: colors.gold, borderRadius: 18,
  },
  avatarFrame: { borderRadius: 52, borderWidth: 2, borderColor: colors.gold, padding: 4, backgroundColor: colors.background },
  profileLevel: { alignSelf: 'stretch' },
  profileEditor: {
    gap: spacing.sm, padding: spacing.sm, borderWidth: 1, borderColor: colors.goldBorder, borderRadius: 16,
  },
  avatarChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
});
