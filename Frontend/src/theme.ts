import { Platform } from 'react-native';

export const colors = {
  background: '#050e0b', emerald: '#041c14', forest: '#0d3022', felt: '#16482e',
  gold: '#edc773', goldBorder: '#936832', goldLight: '#ffe3a0', burgundy: '#641c18',
  ivory: '#f5e6c8', muted: '#c3bc9f', ink: '#221409', line: '#385343', green: '#aad979',
};
export const gradients = {
  background: [colors.emerald, colors.background, '#020907'],
  gold: ['#ffe5a4', '#e8b550', '#b57526'],
  burgundy: ['#76302a', '#421314'],
  panel: ['#18382a', '#0a2018'],
  felt: ['#205737', '#103720', '#0b2215'],
} as const;
export const spacing = { xs: 6, sm: 10, md: 16, lg: 24, xl: 34 };
export const sizes = { touch: 48, radius: 12, content: 540 };
export const motion = { reveal: 380, splash: 1400, cut: 320, deal: 720, collect: 360 };
export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });
export const goldShadow = {
  shadowColor: '#000', shadowOpacity: 0.32, shadowRadius: 8,
  shadowOffset: { width: 0, height: 4 }, elevation: 3,
};
