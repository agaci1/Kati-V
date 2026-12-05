import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { copy } from '../src/copy.ts';
import { collectedPreview, demoResults, demoTable } from '../src/demo.ts';

const fixture = JSON.parse(readFileSync(new URL('../../docs/fixtures/core-rules-v1.json', import.meta.url)));
const profile = { name: 'Preview', avatar: 1 };

for (const [index, format] of ['three', 'four', 'teams'].entries()) {
  test(`${format} demo projects only the viewer hand, visible cards, and public seat data`, () => {
    const view = demoTable(format, profile, false);
    const deck = fixture.decks.find((sample) => sample.seats === view.seats.length);
    assert.equal(view.tricksPerFloor, deck.tricks);
    assert.equal(view.hand.length, deck.tricks);
    if (deck.excluded.length) assert.ok(!view.hand.some(({ rank, suit }) => rank === '2' && suit === '♠'));
    assert.ok(!('deck' in view));
    for (const seat of view.seats) {
      assert.deepEqual(Object.keys(seat).sort(), ['avatar', 'id', 'name', 'remaining', 'team']);
    }
    assert.equal(new Set(collectedPreview(view).map(({ seat }) => seat)).size, deck.seats);
    assert.equal(view.firstRecipient, (view.cutterSeat + 1) % deck.seats);
    assert.equal(view.nextLeader, (view.firstRecipient + 1) % deck.seats);
    assert.deepEqual(demoResults(format, false), Object.values(fixture.matches[index].standingsFromFloorFive[0]));
  });
}

test('the team overtime preview preserves seats, partners and cumulative totals', () => {
  const initial = demoTable('teams', profile, false);
  const overtime = demoTable('teams', profile, true);
  const [floorFive, floorSix] = fixture.matches[2].standingsFromFloorFive;
  assert.deepEqual(initial.seats.map(({ id, team }) => [id, team]), overtime.seats.map(({ id, team }) => [id, team]));
  assert.deepEqual(overtime.seats.map(({ team }) => team), ['A', 'B', 'A', 'B']);
  assert.equal(overtime.floor, 6);
  assert.equal(overtime.firstRecipient, fixture.matches[2].firstRecipients[5]);
  assert.deepEqual(collectedPreview(overtime).map(({ seat }) => seat), [2, 3, 0, 1]);
  assert.deepEqual(overtime.scores, Object.values(floorFive));
  assert.deepEqual(demoResults('teams', true), Object.values(floorSix));
  assert.ok(floorSix.A > floorSix.B);
});

test('each copy key has nonempty Albanian and English values', () => {
  for (const [key, values] of Object.entries(copy)) {
    assert.equal(values.length, 2, key);
    assert.ok(values.every((value) => value.trim()), key);
  }
});
