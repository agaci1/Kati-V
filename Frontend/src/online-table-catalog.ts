import type { ImageSourcePropType } from 'react-native';
import type { CopyKey } from './copy';
import { demoBalance } from './demo';

export const onlineFormats = ['four', 'teams'] as const;

export type OnlineTableId = 'berat' | 'shkoder' | 'korce' | 'sarande' | 'tirane';

export const onlineTables: readonly {
  id: OnlineTableId;
  city: string;
  title: string;
  detail: CopyKey;
  fee: number;
  accent: string;
  image: ImageSourcePropType;
}[] = [
  { id: 'berat', city: 'Berat', title: '1001 Chances', detail: 'tableBerat', fee: 100, accent: '#ffca89', image: require('../assets/online-tables/berat.jpg') },
  { id: 'shkoder', city: 'Shkodër', title: 'Lake Royale', detail: 'tableShkoder', fee: 250, accent: '#b9e5a5', image: require('../assets/online-tables/shkoder.jpg') },
  { id: 'korce', city: 'Korçë', title: 'Winter Palace', detail: 'tableKorce', fee: 500, accent: '#c5e2ff', image: require('../assets/online-tables/korce.jpg') },
  { id: 'sarande', city: 'Sarandë', title: 'Ionian Pearl', detail: 'tableSarande', fee: 1000, accent: '#94f0ec', image: require('../assets/online-tables/sarande.jpg') },
  { id: 'tirane', city: 'Tiranë', title: 'Royal Grand', detail: 'tableTirane', fee: 2500, accent: '#ffdb80', image: require('../assets/online-tables/tirane.jpg') },
];

export function getOnlineTable(id: string | undefined) {
  return onlineTables.find((table) => table.id === id);
}

export function canEnterOnlineTable(fee: number, balance = demoBalance) {
  return balance >= fee;
}
