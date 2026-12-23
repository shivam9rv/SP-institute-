import { Platform } from 'react-native';

export const Colors = {
  navy: '#0B1F3A',
  navyDeep: '#071526',
  gold: '#B08D57',
  goldSoft: '#E8D7B8',
  cream: '#F7F4EC',
  grey: '#F3F1EB',
  blue: '#3D5A80',
  ink: '#1C2838',
  white: '#FFFFFF',
  danger: '#9B2C2C',
  success: '#276749',
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
  },
  web: {
    sans: 'system-ui',
    serif: 'Georgia, "Times New Roman", serif',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;
