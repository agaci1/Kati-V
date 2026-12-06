import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { CardCarousel, HorizontalCards, type GalleryCard } from './card-carousel';
import type { CopyKey } from './copy';
import { demoBalance, samplePlayers } from './demo';
import { modesEventsArt } from './modes-events-art';
import { go } from './navigation';
import { useCopy, useSession } from './state';
import { colors, goldShadow, gradients, spacing } from './theme';
import {
  Body, BurgundyButton, EmptyState, Field, GameModal, GoldButton,
  Heading, KatiLogo, LayoutColumns, MenuRow, PlayerAvatar,
  ProgressBar, Screen, VeagleBalance,
} from './ui';

function PreviewModal({ item, onClose, detail = 'service' }: {
  item: CopyKey | null; onClose: () => void; detail?: CopyKey;
}) {
  const t = useCopy();
  if (!item) return null;
  return <GameModal title={t(item)} onClose={onClose}><Body>{t(detail)}</Body></GameModal>;
}

const challengeCards = [
  { title: 'master', art: 7, palette: ['#144632', '#062318'] },
  { title: 'streak', art: 8, palette: ['#533861', '#251731'] },
  { title: 'danger', detail: 'dangerScope', art: 9, palette: ['#59231d', '#260b0c'] },
] as const satisfies readonly GalleryCard[];

export function ChallengesScreen() {
  const t = useCopy();
  return (
    <Screen title="challenges" wide centered>
      <LinearGradient colors={gradients.panel} style={styles.progressSummary}>
        <Body center gold>{t('preview')} · 12 / 20</Body>
        <ProgressBar value={60} label={t('challenges')} />
      </LinearGradient>
      <CardCarousel items={challengeCards} atlas={modesEventsArt} />
    </Screen>
  );
}

const shop = [
  { title: 'cardsPack', detail: 'shopCardsDetail', art: 0, palette: ['#59231d', '#260b0c'] },
  { title: 'premiumTable', detail: 'shopTableDetail', art: 1, palette: ['#144632', '#062318'] },
  { title: 'exclusiveAvatar', detail: 'shopAvatarDetail', art: 2, palette: ['#234a64', '#111f34'] },
] as const satisfies readonly GalleryCard[];

const shopAtlas = { source: require('../assets/shop-card-art.jpg'), columns: 3, rows: 1, tileAspect: 1 };

export function WalletScreen() {
  const t = useCopy();
  const [item, setItem] = useState<CopyKey | null>(null);
  return (
    <Screen title="wallet" tabs="wallet" wide>
      <View style={styles.hero}>
        <VeagleBalance amount={demoBalance} />
        <Body center>{t('economy')}</Body>
      </View>
      <CardCarousel items={shop} atlas={shopAtlas} onSelect={({ title }) => setItem(title)} />
      <PreviewModal item={item} onClose={() => setItem(null)} detail="economy" />
    </Screen>
  );
}

export function FriendsScreen() {
  const t = useCopy();
  const [query, setQuery] = useState('');
  const [item, setItem] = useState<CopyKey | null>(null);
  const players = samplePlayers.slice(1).filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Screen title="friends" wide centered>
      <Body center>{t('preview')}</Body>
      <LinearGradient colors={gradients.panel} style={styles.friendActions}>
        <Field value={query} onChangeText={setQuery} placeholder={t('search')} accessibilityLabel={t('search')} />
        <LayoutColumns>
          <GoldButton label={t('addFriend')} onPress={() => setItem('addFriend')} />
          <BurgundyButton label={t('invite')} onPress={() => setItem('invite')} />
        </LayoutColumns>
      </LinearGradient>
      {players.length ? (
        <HorizontalCards count={players.length} renderCards={(width) => players.map(({ id, name, online, avatar }) => (
          <LinearGradient key={id} colors={online ? ['#225039', '#0a281b'] : ['#293939', '#101e1d']}
            style={[styles.friendCard, { width }, online && styles.onlineCard]}>
            <PlayerAvatar variant={avatar} size={56} active={online} />
            <Heading>{name}</Heading>
            <View style={styles.presence}>
              <View style={[styles.presenceDot, online && styles.onlineDot]} />
              <Body center>{t(online ? 'online' : 'away')}</Body>
            </View>
          </LinearGradient>
        ))} />
      ) : <EmptyState message={t('noFriends')} />}
      <PreviewModal item={item} onClose={() => setItem(null)} />
    </Screen>
  );
}

const tournamentCards = [
  { title: 'weekly', art: 4, palette: ['#144632', '#062318'] },
  { title: 'weekend', art: 5, palette: ['#234a64', '#111f34'] },
  { title: 'special', art: 6, palette: ['#59231d', '#260b0c'] },
] as const satisfies readonly GalleryCard[];

export function TournamentsScreen() {
  const t = useCopy();
  const [item, setItem] = useState<CopyKey | null>(null);
  return (
    <Screen title="tournaments" wide centered>
      <Body center>{t('preview')}</Body>
      <CardCarousel items={tournamentCards} atlas={modesEventsArt} onSelect={({ title }) => setItem(title)} />
      <PreviewModal item={item} onClose={() => setItem(null)} />
    </Screen>
  );
}

export function SettingsScreen() {
  const t = useCopy();
  const { language, sound, notifications, update } = useSession();
  const [item, setItem] = useState<CopyKey | null>(null);
  return (
    <Screen title="settings">
      <Body center>{t('settingsDemo')}</Body>
      <LayoutColumns count={3}>
        <MenuRow label={t('sound')} icon="volume-high" trailing={
          <Switch accessibilityLabel={t('sound')} value={sound} onValueChange={(value) => update({ sound: value })}
            trackColor={{ true: colors.felt }} thumbColor={colors.goldLight} />
        } />
        <MenuRow label={t('appearance')} icon="palette-outline" onPress={() => setItem('appearance')} />
        <MenuRow label={t('language')} detail={language === 'sq' ? 'Shqip' : 'English'} icon="translate"
          onPress={() => setItem('language')} />
        <MenuRow label={t('notifications')} icon="bell-outline" trailing={
          <Switch accessibilityLabel={t('notifications')} value={notifications} onValueChange={(value) => update({ notifications: value })}
            trackColor={{ true: colors.felt }} thumbColor={colors.goldLight} />
        } />
        <MenuRow label={t('privacy')} icon="shield-lock-outline" onPress={() => setItem('privacy')} />
        <MenuRow label={t('help')} icon="help-circle-outline" onPress={go('/help')} />
        <MenuRow label={t('about')} icon="information-outline" onPress={go('/about')} />
      </LayoutColumns>
      {item === 'language' ? <GameModal title={t('language')} onClose={() => setItem(null)}>
        <MenuRow label="Shqip" onPress={() => { update({ language: 'sq' }); setItem(null); }} />
        <MenuRow label="English" onPress={() => { update({ language: 'en' }); setItem(null); }} />
      </GameModal> : <PreviewModal item={item} onClose={() => setItem(null)} />}
    </Screen>
  );
}

export function AboutScreen() {
  const t = useCopy();
  const [item, setItem] = useState<CopyKey | null>(null);
  return (
    <Screen title="about" centered>
      <LayoutColumns>
        <View style={styles.hero}>
          <KatiLogo small />
          <Heading>KATI V</Heading>
          <Body center>{t('onboarding1')}</Body><Body center gold>{t('version')} 1.0.0</Body>
        </View>
        <View style={styles.group}>
          <MenuRow label={t('rules')} icon="book-open-variant" onPress={go('/help')} />
          <MenuRow label={t('privacy')} icon="shield-lock-outline" onPress={() => setItem('privacy')} />
          <MenuRow label={t('terms')} icon="file-document-outline" onPress={() => setItem('terms')} />
        </View>
      </LayoutColumns>
      <PreviewModal item={item} onClose={() => setItem(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  progressSummary: {
    padding: spacing.sm, gap: spacing.xs, borderWidth: 1, borderColor: colors.goldBorder, borderRadius: 14,
  },
  friendActions: {
    padding: spacing.sm, gap: spacing.sm, borderWidth: 1, borderColor: colors.goldBorder, borderRadius: 16,
  },
  friendCard: {
    ...goldShadow, alignItems: 'center', gap: spacing.xs, padding: spacing.sm,
    borderWidth: 1, borderColor: colors.line, borderRadius: 18,
  },
  onlineCard: { borderColor: colors.goldBorder },
  presence: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  presenceDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.muted },
  onlineDot: { backgroundColor: colors.green },
  hero: { alignItems: 'center', gap: spacing.sm },
  group: { gap: spacing.sm },
});
