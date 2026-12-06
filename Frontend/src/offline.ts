import type { Card, MatchCommand, PublicSeat, Rank, Suit, TableView } from './match';
import type { TableFormat } from './state';

const suits: readonly Suit[] = ['♠', '♥', '♦', '♣'];
const ranks: readonly Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

export function leadingPlay(played: TableView['played']) {
  const opening = played[0];
  if (!opening) return undefined;
  return played.reduce((best, play) =>
    play.card.suit === opening.card.suit && ranks.indexOf(play.card.rank) > ranks.indexOf(best.card.rank)
      ? play : best, opening);
}

const sameCard = (a: Card, b: Card) => a.rank === b.rank && a.suit === b.suit;

function shuffle(deck: readonly Card[]) {
  const cards = [...deck];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function cardPoints({ rank, suit }: Card) {
  if (rank === 'K' && suit === '♠') return -16;
  if (rank === 'Q') return suit === '♥' ? -6 : -4;
  return suit === '♥' ? -2 : 0;
}

type Seat = Pick<PublicSeat, 'id' | 'name' | 'avatar'>;
type Phase = 'cut' | 'handoff' | 'play' | 'trick' | 'floor' | 'complete';
type OfflineCommand = MatchCommand | { type: 'reveal' } | { type: 'continue' };
type Play = TableView['played'][number];

export function createOfflineMatch(
  format: TableFormat,
  seats: readonly Seat[],
  initialCutter = Math.floor(Math.random() * seats.length),
  orderDeck: (deck: readonly Card[], floor: number) => readonly Card[] = shuffle,
) {
  const count = format === 'three' ? 3 : 4;
  if (seats.length !== count || new Set(seats.map(({ id }) => id)).size !== count
    || !Number.isInteger(initialCutter) || initialCutter < 0 || initialCutter >= count) {
    throw new Error('Invalid offline seating');
  }

  const players = seats.map((seat) => ({ ...seat }));
  const deck = suits.flatMap((suit) => ranks.map((rank) => ({ suit, rank })))
    .filter(({ rank, suit }) => count === 4 || rank !== '2' || suit !== '♠');
  const tricksPerFloor = deck.length / count;
  const hands: Card[][] = players.map(() => []);
  const scores = Array<number>(format === 'teams' ? 2 : count).fill(0);
  const floorScores = scores.map(() => 0);
  let phase: Phase = 'cut';
  let revision = 0;
  let floor = 1;
  let trick = 1;
  let pendingDeck = orderDeck(deck, floor);
  let played: Play[] = [];
  let lastTrick: { winner: number; points: number } | undefined;

  const cutter = () => (initialCutter + floor - 1) % count;
  const first = () => (cutter() + 1) % count;
  const turn = () => (cutter() + trick + played.length) % count;
  const winners = () => scores.flatMap((score, index) => score === Math.max(...scores) ? [index] : []);

  function legalCards() {
    const hand = hands[turn()];
    const lead = played[0]?.card.suit;
    const following = hand.filter(({ suit }) => suit === lead);
    return following.length ? following : hand;
  }

  function getView() {
    const viewerSeat = phase === 'cut' ? cutter() : turn();
    const view: TableView = {
      format, floor, trick, tricksPerFloor, viewerSeat,
      cutterSeat: cutter(), firstRecipient: first(), turnSeat: viewerSeat,
      nextLeader: (cutter() + trick + 1) % count,
      seats: players.map((seat, index) => ({
        ...seat, remaining: hands[index].length,
        team: format === 'teams' ? index % 2 === 0 ? 'A' : 'B' : undefined,
      })),
      hand: phase === 'play' ? hands[viewerSeat].map((card) => ({ ...card })) : [],
      played: played.map(({ seat, card }) => ({ seat, card: { ...card } })),
      scores: [...scores],
    };
    return {
      view, phase, revision, deckSize: deck.length,
      legal: phase === 'play' ? legalCards().map((card) => ({ ...card })) : [],
      lastTrick: lastTrick && { ...lastTrick }, floorScores: [...floorScores],
      winner: phase === 'complete' ? winners()[0] : undefined,
      overtimeRequired: phase === 'floor' && floor >= 5 && winners().length > 1,
    };
  }

  function submit(expectedRevision: number, command: OfflineCommand) {
    if (expectedRevision !== revision) throw new Error('Stale offline command');
    if (phase === 'cut' && command.type === 'cut') {
      const { split } = command;
      if (!Number.isInteger(split) || split <= 0 || split >= pendingDeck.length) {
        throw new Error('Cut must leave two nonempty piles');
      }
      const cut = [...pendingDeck.slice(split), ...pendingDeck.slice(0, split)];
      cut.forEach((card, index) => hands[(first() + index) % count].push(card));
      pendingDeck = [];
      phase = 'handoff';
    } else if (phase === 'handoff' && command.type === 'reveal') {
      phase = 'play';
    } else if (phase === 'play' && command.type === 'play') {
      const card = legalCards().find((held) => sameCard(held, command.card));
      if (!card) throw new Error('Illegal play');
      const seat = turn();
      hands[seat].splice(hands[seat].indexOf(card), 1);
      played.push({ seat, card });
      if (played.length === count) {
        const winner = leadingPlay(played)!.seat;
        const points = played.reduce((sum, play) => sum + cardPoints(play.card), 2);
        const competitor = format === 'teams' ? winner % 2 : winner;
        scores[competitor] += points;
        floorScores[competitor] += points;
        lastTrick = { winner, points };
        phase = 'trick';
      } else {
        phase = 'handoff';
      }
    } else if (phase === 'trick' && command.type === 'continue') {
      played = [];
      lastTrick = undefined;
      if (trick === tricksPerFloor) {
        phase = 'floor';
      } else {
        trick++;
        phase = 'handoff';
      }
    } else if (phase === 'floor' && command.type === 'continue') {
      if (floor >= 5 && winners().length === 1) {
        phase = 'complete';
      } else {
        pendingDeck = orderDeck(deck, floor + 1);
        floor++;
        trick = 1;
        floorScores.fill(0);
        phase = 'cut';
      }
    } else {
      throw new Error('Command is invalid for this match phase');
    }
    revision++;
    return getView();
  }

  return { getView, submit };
}
