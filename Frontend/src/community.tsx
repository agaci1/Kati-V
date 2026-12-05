import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import type { CopyKey } from './copy';
import { demoBalance, demoExperience, samplePlayers } from './demo';
import { go } from './navigation';
import { useCopy, useSession } from './state';
import { colors, motion, spacing } from './theme';
import {
  AchievementBadge, Body, BurgundyButton, EmptyState, Field, GameModal, GoldButton,
  Heading, Icon, type IconName, KatiLogo, LayoutColumns, LeaderboardRow, MenuRow, PlayerAvatar,
  ProgressBar, Screen, ShopItemCard, VeagleBalance,
} from './ui';

function PreviewModal({ item, onClose, detail = 'service' }: {
  item: CopyKey | null; onClose: () => void; detail?: CopyKey;
}) {
  const t = useCopy();
  if (!item) return null;
  return <GameModal title={t(item)} onClose={onClose}><Body>{t(detail)}</Body></GameModal>;
}

export function ChallengesScreen() {
  const t = useCopy();
  return (
    <Screen title="challenges">
      <View style={styles.hero}><Icon name="medal-outline" size={62} /><Body center>{t('preview')} · 12 / 20</Body></View>
      <ProgressBar value={60} label={t('challenges')} />
      <Animated.View entering={FadeInDown.duration(motion.reveal).reduceMotion(ReduceMotion.System)} style={styles.group}>
        <LayoutColumns count={3}>
          <AchievementBadge label={t('master')} icon="crown-outline" />
          <AchievementBadge label={t('streak')} icon="trophy-variant-outline" />
          <AchievementBadge label={t('danger')} icon="cards-spade-outline" detail={t('dangerScope')} />
        </LayoutColumns>
      </Animated.View>
    </Screen>
  );
}

const shop = [
  ['cardsPack', 'cards-playing-outline'], ['premiumTable', 'poker-chip'], ['exclusiveAvatar', 'account-star-outline'],
] as const;
export function WalletScreen() {
  const t = useCopy();
  const [item, setItem] = useState<CopyKey | null>(null);
  return (
    <Screen title="wallet" tabs="wallet">
      <VeagleBalance amount={demoBalance} />
      <Body center>{t('economy')}</Body>
      <LayoutColumns count={3}>
        {shop.map(([key, icon]) => <ShopItemCard key={key} label={t(key)} icon={icon} onPress={() => setItem(key)} />)}
      </LayoutColumns>
      <PreviewModal item={item} onClose={() => setItem(null)} detail="economy" />
    </Screen>
  );
}

export function ProgressionScreen() {
  const t = useCopy();
  const { level, current, target } = demoExperience;
  return (
    <Screen title="progression">
      <View style={styles.hero}>
        <Icon name="shield-star" size={68} />
        <Heading>{t('level')} {level}</Heading><Body center>{t('preview')}</Body>
        <Body gold>EXP {current.toLocaleString()} / {target.toLocaleString()}</Body>
      </View>
      <Animated.View entering={FadeInDown.duration(motion.reveal).reduceMotion(ReduceMotion.System)}>
        <ProgressBar value={current / target * 100} label="EXP" />
      </Animated.View>
      <MenuRow label={`${t('nextLevel')} · ${level + 1}`} detail={t('rewards')} icon="star-circle-outline" />
    </Screen>
  );
}

export function LeaderboardScreen() {
  const t = useCopy();
  const [filter, setFilter] = useState<'global' | 'friends'>('global');
  const rows = filter === 'global' ? samplePlayers : samplePlayers.slice(1);
  return (
    <Screen title="leaderboard" tabs="leaderboard">
      <View style={styles.row}>
        {(['global', 'friends'] as const).map((option) => {
          const Choice = filter === option ? GoldButton : BurgundyButton;
          return <View key={option} style={styles.grow}>
            <Choice selected={filter === option} label={t(option)} onPress={() => setFilter(option)} />
          </View>;
        })}
      </View>
      <Body center>{t('preview')}</Body>
      <LayoutColumns>
        {rows.map(({ id, avatar, name, rating }, index) => (
          <LeaderboardRow key={id} rank={index + 1} name={name} avatar={avatar} score={rating.toLocaleString()} />
        ))}
      </LayoutColumns>
    </Screen>
  );
}

export function FriendsScreen() {
  const t = useCopy();
  const [query, setQuery] = useState('');
  const [item, setItem] = useState<CopyKey | null>(null);
  const players = samplePlayers.slice(1).filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Screen title="friends">
      <Body center>{t('preview')}</Body>
      <LayoutColumns>
        <View style={styles.group}>
          <Field value={query} onChangeText={setQuery} placeholder={t('search')} accessibilityLabel={t('search')} />
          <GoldButton label={t('addFriend')} onPress={() => setItem('addFriend')} />
          <BurgundyButton label={t('invite')} onPress={() => setItem('invite')} />
        </View>
        <View style={styles.group}>
          {players.map(({ id, name, online, avatar }) => (
            <MenuRow key={id} label={name} detail={t(online ? 'online' : 'away')} trailing={<PlayerAvatar variant={avatar} />} />
          ))}
          {players.length === 0 && <EmptyState message={t('noFriends')} />}
        </View>
      </LayoutColumns>
      <PreviewModal item={item} onClose={() => setItem(null)} />
    </Screen>
  );
}

export function TournamentsScreen() {
  const t = useCopy();
  const [item, setItem] = useState<CopyKey | null>(null);
  return (
    <Screen title="tournaments">
      <View style={styles.hero}><Icon name="trophy-outline" size={66} /><Body center>{t('preview')}</Body></View>
      <LayoutColumns count={3}>
        {(['weekly', 'weekend', 'special'] as const).map((key) =>
          <MenuRow key={key} label={t(key)} icon="trophy-variant-outline" onPress={() => setItem(key)} />)}
      </LayoutColumns>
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

const helpItems: readonly [CopyKey, IconName, CopyKey][] = [
  ['rules', 'book-open-variant', 'rulesBody'], ['faq', 'help-circle-outline', 'overtimeBody'],
  ['guide', 'cards-outline', 'guideBody'], ['support', 'lifebuoy', 'service'],
];
export function HelpScreen() {
  const t = useCopy();
  const [item, setItem] = useState<(typeof helpItems)[number] | null>(null);
  return (
    <Screen title="help">
      <LayoutColumns count={3}>
        {helpItems.map((entry) => <MenuRow key={entry[0]} label={t(entry[0])} icon={entry[1]} onPress={() => setItem(entry)} />)}
        <MenuRow label={t('about')} icon="information-outline" onPress={go('/about')} />
      </LayoutColumns>
      {item && <GameModal title={t(item[0])} onClose={() => setItem(null)}>
        <Body>{t(item[2])}</Body>
        {item[0] === 'guide' && <Body>{t('scoringBody')}</Body>}
      </GameModal>}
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
  hero: { alignItems: 'center', gap: spacing.sm },
  group: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  grow: { flex: 1 },
});
