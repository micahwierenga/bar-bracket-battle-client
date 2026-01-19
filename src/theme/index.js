import { MD3DarkTheme } from 'react-native-paper';

const theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#F59E0B',
    primaryContainer: '#78350F',
    secondary: '#FBBF24',
    secondaryContainer: '#92400E',
    tertiary: '#FCD34D',
    tertiaryContainer: '#A16207',
    surface: '#1E1E1E',
    surfaceVariant: '#2A2A2A',
    background: '#121212',
    error: '#EF4444',
    errorContainer: '#7F1D1D',
    onPrimary: '#000000',
    onPrimaryContainer: '#FDE68A',
    onSecondary: '#000000',
    onSecondaryContainer: '#FEF3C7',
    onTertiary: '#000000',
    onTertiaryContainer: '#FEF9C3',
    onSurface: '#E5E5E5',
    onSurfaceVariant: '#A3A3A3',
    onBackground: '#E5E5E5',
    onError: '#FFFFFF',
    onErrorContainer: '#FCA5A5',
    outline: '#525252',
    outlineVariant: '#404040',
    inverseSurface: '#E5E5E5',
    inverseOnSurface: '#1E1E1E',
    inversePrimary: '#B45309',
    elevation: {
      level0: 'transparent',
      level1: '#1E1E1E',
      level2: '#252525',
      level3: '#2A2A2A',
      level4: '#2E2E2E',
      level5: '#333333',
    },
  },
  roundness: 8,
};

export const colors = {
  amber: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
  },
  dark: {
    background: '#121212',
    surface: '#1E1E1E',
    surfaceVariant: '#2A2A2A',
    border: '#333333',
  },
  status: {
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
  },
};

export default theme;
