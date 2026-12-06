export const previewLimit = 10;
export const leaderboardLimit = 100;

export function rankPlayers<Player extends { id: string; rating: number }>(players: readonly Player[]) {
  return [...players]
    .sort((first, second) => second.rating - first.rating || first.id.localeCompare(second.id, 'en', { numeric: true }))
    .map((player, index) => ({ player, rank: index + 1 }));
}

export function leaderboardRows<Player extends { id: string; rating: number }>(
  players: readonly Player[],
  viewerId: string,
) {
  const ranked = rankPlayers(players);
  const leaders = ranked.slice(0, leaderboardLimit);
  const viewer = ranked.find(({ player }) => player.id === viewerId);
  return viewer && viewer.rank > leaderboardLimit ? [...leaders, viewer] : leaders;
}
