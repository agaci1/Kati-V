import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState, type ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import type { CopyKey } from './copy';
import { useCopy } from './state';
import { colors, goldShadow, serif, spacing } from './theme';
import { Icon } from './ui';

export type GalleryCard = {
  title: CopyKey;
  detail?: CopyKey;
  art: number;
  palette: readonly [string, string];
};

export type CardAtlas = { source: ImageSourcePropType; columns: number; rows: number; tileAspect: number };

const outerBorder = 1;
const framePadding = 2;
const innerBorder = 1;

export function CardIllustration({ atlas, index, width, height }: {
  atlas: CardAtlas; index: number; width: number; height: number;
}) {
  const tileWidth = Math.max(width, height * atlas.tileAspect);
  const tileHeight = tileWidth / atlas.tileAspect;
  const column = index % atlas.columns;
  const row = Math.floor(index / atlas.columns);

  return (
    <View style={[styles.art, { height }]}>
      <Image
        accessible={false}
        source={atlas.source}
        resizeMode="stretch"
        style={{
          position: 'absolute',
          width: atlas.columns * tileWidth,
          height: atlas.rows * tileHeight,
          left: (width - tileWidth) / 2 - column * tileWidth,
          top: (height - tileHeight) / 2 - row * tileHeight,
        }}
      />
    </View>
  );
}

function GalleryTile({ card, atlas, width, artHeight, onPress }: {
  card: GalleryCard; atlas: CardAtlas; width: number; artHeight: number; onPress?: () => void;
}) {
  const t = useCopy();
  const innerWidth = Math.max(1, width - 2 * (outerBorder + framePadding + innerBorder));

  const content = (
    <View style={styles.cardFace}>
      <CardIllustration atlas={atlas} index={card.art} width={innerWidth} height={artHeight} />
      <LinearGradient colors={card.palette} style={styles.caption}>
        <View style={styles.cardTitleRow}>
          <Text style={styles.cardTitle}>{t(card.title)}</Text>
          {onPress && <Icon name="chevron-right" size={21} />}
        </View>
        {card.detail && <Text style={styles.cardDetail}>{t(card.detail)}</Text>}
      </LinearGradient>
    </View>
  );
  const frame = [styles.card, { width }];
  if (!onPress) return <View style={frame}>{content}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(card.title)}
      accessibilityHint={card.detail ? t(card.detail) : undefined}
      onPress={onPress}
      style={({ pressed }) => [...frame, pressed && styles.cardPressed]}
    >
      {content}
    </Pressable>
  );
}

export function CardCarousel<Card extends GalleryCard>({ items, atlas, onSelect }: {
  items: readonly Card[]; atlas: CardAtlas; onSelect?: (card: Card) => void;
}) {
  const { height } = useWindowDimensions();
  return (
    <HorizontalCards count={items.length} renderCards={(cardWidth) => items.map((card) => (
      <GalleryTile key={card.title} card={card} atlas={atlas} width={cardWidth}
        artHeight={Math.min(cardWidth * 0.75, Math.max(100, height * 0.36))}
        onPress={onSelect ? () => onSelect(card) : undefined} />
    ))} />
  );
}

export function HorizontalCards({ count, renderCards }: { count: number; renderCards: (width: number) => ReactNode }) {
  const t = useCopy();
  const reduceMotion = useReducedMotion();
  const { width: windowWidth } = useWindowDimensions();
  const scroll = useRef<ScrollView>(null);
  const [viewport, setViewport] = useState(0);
  const [offset, setOffset] = useState(0);
  const width = viewport || Math.max(1, windowWidth - 2 * spacing.md);
  const preferred = width >= 670 ? 3.13 : width >= 490 ? 2.15 : 1.15;
  const visible = Math.max(1, Math.min(preferred, count));
  const gaps = Math.ceil(visible) - 1;
  const cardWidth = Math.max(1, Math.floor((width - gaps * spacing.sm) / visible));
  const stride = cardWidth + spacing.sm;
  const maxOffset = Math.max(0, count * stride - spacing.sm - width);

  return (
    <View onLayout={({ nativeEvent }) => setViewport(nativeEvent.layout.width)} style={styles.carousel}>
      <ScrollView
        ref={scroll}
        horizontal
        decelerationRate="fast"
        snapToInterval={stride}
        showsHorizontalScrollIndicator={false}
        onScroll={({ nativeEvent }) => setOffset(nativeEvent.contentOffset.x)}
        scrollEventThrottle={32}
        contentContainerStyle={styles.track}
      >
        {renderCards(cardWidth)}
      </ScrollView>
      {maxOffset > 1 && (
        <View style={styles.steps}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('previousCards')}
            disabled={offset <= 1} accessibilityState={{ disabled: offset <= 1 }}
            style={[styles.step, offset <= 1 && styles.inactive]}
            onPress={() => scroll.current?.scrollTo({ x: Math.max(0, Math.ceil(offset / stride - 0.01) * stride - stride), animated: !reduceMotion })}>
            <Icon name="chevron-left" size={22} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={t('nextCards')}
            disabled={offset >= maxOffset - 1} accessibilityState={{ disabled: offset >= maxOffset - 1 }}
            style={[styles.step, offset >= maxOffset - 1 && styles.inactive]}
            onPress={() => scroll.current?.scrollTo({ x: Math.min(maxOffset, Math.floor(offset / stride + 0.01) * stride + stride), animated: !reduceMotion })}>
            <Icon name="chevron-right" size={22} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  carousel: { width: '100%' },
  track: { gap: spacing.sm, paddingBottom: spacing.sm, alignItems: 'stretch' },
  card: {
    ...goldShadow, borderRadius: 17, borderWidth: outerBorder, borderColor: colors.gold,
    backgroundColor: '#352414', padding: framePadding,
  },
  cardPressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  cardFace: { flex: 1, overflow: 'hidden', borderRadius: 14, borderWidth: innerBorder, borderColor: colors.goldBorder },
  art: { overflow: 'hidden', backgroundColor: colors.background },
  caption: { flex: 1, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderTopWidth: 1, borderColor: colors.goldBorder },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs },
  cardTitle: { flexShrink: 1, fontFamily: serif, color: colors.goldLight, fontSize: 23, fontWeight: '700' },
  cardDetail: { color: colors.ivory, fontSize: 13, marginTop: 2 },
  steps: { alignSelf: 'center', flexDirection: 'row', gap: spacing.sm },
  step: {
    width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.goldBorder, borderRadius: 22, backgroundColor: colors.emerald,
  },
  inactive: { opacity: 0.45 },
});
