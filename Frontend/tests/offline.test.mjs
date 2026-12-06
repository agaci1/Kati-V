import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createOfflineMatch, leadingPlay } from '../src/offline.ts';

const fixture = JSON.parse(readFileSync(new URL('../../docs/fixtures/core-rules-v1.json', import.meta.url)));
const suits = { SPADES: '♠', HEARTS: '♥', DIAMONDS: '♦', CLUBS: '♣' };
const rankNames = 'TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN JACK QUEEN KING ACE'.split(' ');
const rankLabels = '2 3 4 5 6 7 8 9 10 J Q K A'.split(' ');
const ranks = Object.fromEntries(rankNames.map((name, index) => [name, rankLabels[index]]));
const card = (code) => {
  const [suit, rank] = code.split(':');
  return { suit: suits[suit], rank: ranks[rank] };
};
const players = (count) => Array.from({ length: count }, (_, avatar) => ({
  id: `p${avatar}`, name: `Player ${avatar + 1}`, avatar,
}));

for (const sample of fixture.matches) {
  test(`offline replay: ${sample.name}`, () => {
    const { seats, teams, initialCutter } = sample;
    const format = teams ? 'teams' : seats === 3 ? 'three' : 'four';
    const split = 7;
    const decks = sample.postCutDecks.map((source) => source.split(' ').map(card));
    const match = createOfflineMatch(format, players(seats), initialCutter, (deck, floor) => {
      const postCut = decks[floor - 1];
      assert.equal(postCut.length, deck.length);
      assert.deepEqual(new Set(postCut.map((value) => JSON.stringify(value))), new Set(deck.map((value) => JSON.stringify(value))));
      return [...postCut.slice(-split), ...postCut.slice(0, -split)];
    });
    let state = match.getView();
    const submit = (command) => { state = match.submit(state.revision, command); };
    const deckRules = fixture.decks.find((entry) => entry.seats === seats);
    for (const [index, deck] of decks.entries()) {
      const floor = index + 1;
      const cutter = (initialCutter + index) % seats;
      const first = sample.firstRecipients[index];
      assert.equal(state.phase, 'cut');
      assert.equal(state.view.floor, floor);
      assert.equal(state.view.cutterSeat, cutter);
      assert.equal(state.view.firstRecipient, first);
      assert.deepEqual(state.view.hand, []);
      submit({ type: 'cut', split });
      for (let trick = 1; trick <= deckRules.tricks; trick++) {
        for (let offset = 0; offset < seats; offset++) {
          const seat = (cutter + trick + offset) % seats;
          assert.equal(state.phase, 'handoff');
          assert.equal(state.view.trick, trick);
          assert.equal(state.view.turnSeat, seat);
          assert.deepEqual(state.view.hand, []);
          assert.deepEqual(state.legal, []);
          submit({ type: 'reveal' });
          if (trick === 1) {
            assert.deepEqual(state.view.hand, deck.filter((_, i) => (i + first) % seats === seat));
          }
          assert.equal(state.view.hand.length, deckRules.tricks - trick + 1);
          submit({ type: 'play', card: state.legal[0] });
        }
        assert.equal(state.phase, 'trick');
        assert.equal(state.view.played.length, seats);
        assert.deepEqual(state.view.hand, []);
        submit({ type: 'continue' });
      }
      assert.equal(state.phase, 'floor');
      assert.equal(state.floorScores.reduce((sum, score) => sum + score, 0), deckRules.floorTotal);
      assert.deepEqual(state.view.seats.map(({ id, team }) => [id, team]),
        players(seats).map(({ id }, seat) => [id, teams ? ['A', 'B'][seat % 2] : undefined]));
      if (floor >= 5) assert.deepEqual(state.view.scores, Object.values(sample.standingsFromFloorFive[floor - 5]));
      assert.equal(state.overtimeRequired, floor >= 5 && floor < decks.length);
      submit({ type: 'continue' });
    }
    assert.equal(state.phase, 'complete');
    assert.equal((teams ? ['A', 'B'] : players(seats).map(({ id }) => id))[state.winner], sample.winner);
  });
}

test('offline commands reject invalid cuts, stale taps and illegal plays without advancing', () => {
  const match = createOfflineMatch('four', players(4), 0, (deck) => deck);
  assert.throws(() => match.submit(0, { type: 'cut', split: 0 }), /nonempty/);
  assert.throws(() => match.submit(0, { type: 'cut', split: 52 }), /nonempty/);
  const handoff = match.submit(0, { type: 'cut', split: 1 });
  assert.throws(() => match.submit(0, { type: 'reveal' }), /Stale/);
  assert.throws(() => match.submit(handoff.revision, { type: 'play', card: card('SPADES:KING') }), /phase/);
  const opening = match.submit(handoff.revision, { type: 'reveal' });
  const next = match.submit(opening.revision, { type: 'play', card: opening.legal[0] });
  const responding = match.submit(next.revision, { type: 'reveal' });
  const offSuit = responding.view.hand.find(({ suit }) => suit !== opening.legal[0].suit);
  assert.ok(offSuit);
  assert.throws(() => match.submit(responding.revision, { type: 'play', card: offSuit }), /Illegal/);
  assert.deepEqual(match.getView(), responding);
});

test('the current trick leader follows the opening suit as each card is played', () => {
  const plays = [
    { seat: 1, card: { rank: '7', suit: '♣' } },
    { seat: 3, card: { rank: 'A', suit: '♠' } },
    { seat: 2, card: { rank: 'K', suit: '♣' } },
    { seat: 0, card: { rank: 'Q', suit: '♣' } },
  ];
  assert.equal(leadingPlay([]), undefined);
  assert.deepEqual(plays.map((_, index) => leadingPlay(plays.slice(0, index + 1)).seat), [1, 1, 2, 2]);
});
