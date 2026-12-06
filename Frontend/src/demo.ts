import type { Card, PublicSeat, TableView } from './match';
import type { TableFormat } from './state';

export const samplePlayers = [
  { id: 'p0', name: 'Alkeo', avatar: 0, rating: 2450, country: 'countryAlbania', level: 12, online: true },
  { id: 'p1', name: 'Erion', avatar: 1, rating: 2310, country: 'countryKosovo', level: 11, online: true },
  { id: 'p2', name: 'Bora', avatar: 2, rating: 2120, country: 'countryAlbania', level: 10, online: true },
  { id: 'p3', name: 'Dritan', avatar: 3, rating: 2000, country: 'countryKosovo', level: 9, online: false },
] as const;

export const demoPlayerId = samplePlayers[0].id;

export const demoBalance = 12450;
export const demoExperience = { level: 12, current: 7250, target: 10000 };

const hand: readonly Card[] = [
  { rank: 'A', suit: '♠' }, { rank: 'K', suit: '♠' }, { rank: '8', suit: '♠' },
  { rank: '3', suit: '♠' }, { rank: 'Q', suit: '♥' }, { rank: '9', suit: '♥' },
  { rank: '7', suit: '♥' }, { rank: '4', suit: '♥' }, { rank: 'A', suit: '♦' },
  { rank: 'J', suit: '♦' }, { rank: '10', suit: '♦' }, { rank: '8', suit: '♦' },
  { rank: '9', suit: '♣' }, { rank: '6', suit: '♣' }, { rank: '4', suit: '♣' },
  { rank: '3', suit: '♣' }, { rank: '2', suit: '♣' },
];
const publicTrick: TableView['played'] = [
  { seat: 1, card: { rank: '7', suit: '♣' } },
  { seat: 2, card: { rank: 'K', suit: '♣' } },
  { seat: 3, card: { rank: 'Q', suit: '♣' } },
  { seat: 0, card: { rank: '9', suit: '♣' } },
];

const samples = {
  three: { seatCount: 3, tricks: 17, floorFive: [-54, -22, -44], floorSix: null },
  four: { seatCount: 4, tricks: 13, floorFive: [-22, -32, -64, -42], floorSix: null },
  teams: { seatCount: 4, tricks: 13, floorFive: [-80, -80], floorSix: [-92, -100] },
} as const;

export function demoResults(format: TableFormat, overtime: boolean) {
  const sample = samples[format];
  return overtime ? sample.floorSix ?? sample.floorFive : sample.floorFive;
}

export function demoTable(format: TableFormat, profile: Pick<PublicSeat, 'name' | 'avatar'>, overtime: boolean): TableView {
  const { seatCount, tricks, floorFive } = samples[format];
  const extraFloor = format === 'teams' && overtime;
  const firstRecipient = extraFloor ? 2 : 1;
  const played = publicTrick.filter(({ seat }) => seat !== 0 && seat < seatCount);
  return {
    format, floor: extraFloor ? 6 : 1, trick: 1, tricksPerFloor: tricks,
    seats: samplePlayers.slice(0, seatCount).map(({ id, name, avatar }, index) => ({
      id, name: index === 0 ? profile.name : name, avatar: index === 0 ? profile.avatar : avatar,
      remaining: tricks - Number(played.some(({ seat }) => seat === index)),
      team: format === 'teams' ? (index % 2 === 0 ? 'A' : 'B') : undefined,
    })),
    viewerSeat: 0, cutterSeat: extraFloor ? 1 : 0, firstRecipient,
    turnSeat: extraFloor ? firstRecipient : 0, nextLeader: extraFloor ? 3 : 2,
    hand: hand.slice(0, tricks),
    played: extraFloor ? [] : played,
    scores: extraFloor ? floorFive : Array<number>(format === 'teams' ? 2 : seatCount).fill(0),
  };
}

export function collectedPreview(view: TableView): TableView['played'] {
  const { format, floor } = view;
  if (floor === 6) return [publicTrick[1], publicTrick[2], publicTrick[3], publicTrick[0]];
  return publicTrick.filter(({ seat }) => seat !== 3 || format !== 'three');
}
