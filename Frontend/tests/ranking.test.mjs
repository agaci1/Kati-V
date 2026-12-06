import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leaderboardRows, previewLimit, rankPlayers } from '../src/ranking.ts';

function players(total) {
  return Array.from({ length: total }, (_, index) => ({
    id: `player-${total - index}`,
    rating: index,
  }));
}

test('ranks an unsorted field and limits the carousel preview to ten', () => {
  const preview = rankPlayers(players(12)).slice(0, previewLimit);
  assert.equal(preview.length, 10);
  assert.deepEqual(preview[0], { player: { id: 'player-1', rating: 11 }, rank: 1 });
  assert.equal(preview.at(-1).rank, 10);
});

test('shows every available player in a short leaderboard without padding', () => {
  const rows = leaderboardRows(players(4), 'player-3');
  assert.deepEqual(rows.map(({ rank }) => rank), [1, 2, 3, 4]);
  assert.equal(rows.filter(({ player }) => player.id === 'player-3').length, 1);
});

test('keeps the current player in position at the hundredth-place cutoff', () => {
  const rows = leaderboardRows(players(251), 'player-100');
  assert.equal(rows.length, 100);
  assert.equal(rows[99].rank, 100);
  assert.equal(rows[99].player.id, 'player-100');
});

test('appends only the current player at index 100 when ranked outside the top 100', () => {
  const rows = leaderboardRows(players(251), 'player-251');
  assert.equal(rows.length, 101);
  assert.deepEqual(rows.slice(0, 100).map(({ rank }) => rank), Array.from({ length: 100 }, (_, index) => index + 1));
  assert.deepEqual(rows[100], { player: { id: 'player-251', rating: 0 }, rank: 251 });
});

test('shows only the leaders when no viewer rank is available', () => {
  assert.equal(leaderboardRows(players(101), 'unknown').length, 100);
});
