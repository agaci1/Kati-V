import { create } from 'zustand';
import { copy, type Language, type Translate } from './copy';

export type TableFormat = 'three' | 'four' | 'teams';
export type GameMode = 'offline' | 'online' | 'ai' | 'practice';

interface Session {
  language: Language;
  name: string;
  avatar: number;
  format: TableFormat;
  mode: GameMode;
  sound: boolean;
  notifications: boolean;
  update: (values: Partial<Omit<Session, 'update'>>) => void;
}

export const useSession = create<Session>((set) => ({
  language: 'sq',
  name: 'Alkeo',
  avatar: 0,
  format: 'three',
  mode: 'offline',
  sound: true,
  notifications: false,
  update: set,
}));

export function useCopy(): Translate {
  const language = useSession((state) => state.language);
  return (key) => copy[key][language === 'sq' ? 0 : 1];
}
