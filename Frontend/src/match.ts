import type { TableFormat } from './state';

export type Suit = '♠' | '♥' | '♦' | '♣';
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';
export type Card = Readonly<{ rank: Rank; suit: Suit }>;

export type PublicSeat = Readonly<{
  id: string;
  name: string;
  avatar: number;
  remaining: number;
  team?: 'A' | 'B';
}>;

export type TableView = Readonly<{
  format: TableFormat;
  floor: number;
  trick: number;
  tricksPerFloor: number;
  seats: readonly PublicSeat[];
  viewerSeat: number;
  cutterSeat: number;
  firstRecipient: number;
  turnSeat: number;
  nextLeader: number;
  hand: readonly Card[];
  played: readonly { seat: number; card: Card }[];
  scores: readonly number[];
}>;

export type MatchCommand =
  | { type: 'cut'; split: number }
  | { type: 'play'; card: Card };

export interface MatchSession {
  getView(): Promise<TableView>;
  submit(command: MatchCommand): Promise<TableView>;
}
