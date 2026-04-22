export const COLORS = {
  bg: '#0A0B14',
  surface: '#141620',
  surface2: '#1C1F2E',
  surface3: '#252838',
  border: '#2A2D3E',
  primary: '#FF6B9D',
  primaryDark: '#C94B80',
  primaryGlow: 'rgba(255, 107, 157, 0.22)',
  teal: '#43C6AC',
  tealDark: '#2A9B85',
  gold: '#FFB347',
  green: '#00D46A',
  red: '#FF4D4D',
  blue: '#4FACFE',
  textPrimary: '#F0F2FA',
  textSecondary: '#8A8FA8',
  textMuted: '#4E526B',
  white: '#FFFFFF',
  overlay: 'rgba(10, 11, 20, 0.88)',
};

export const PORTRAIT_PALETTES: Array<{ colors: [string, string]; accent: string }> = [
  { colors: ['#FF6B9D', '#9B2C6B'], accent: '#FFD6E8' },
  { colors: ['#FF8E53', '#C84040'], accent: '#FFD8C0' },
  { colors: ['#FEB47B', '#D4449E'], accent: '#FFF0D5' },
  { colors: ['#4FACFE', '#0052D4'], accent: '#CCE8FF' },
  { colors: ['#A18CD1', '#D06AB6'], accent: '#EEE0FF' },
  { colors: ['#FA709A', '#FEE140'], accent: '#FFE0EE' },
  { colors: ['#43C6AC', '#1A5276'], accent: '#C5F5E4' },
  { colors: ['#F093FB', '#A3288F'], accent: '#F8D5FF' },
  { colors: ['#FD746C', '#A33030'], accent: '#FFDAD5' },
  { colors: ['#667EEA', '#5433B8'], accent: '#DDD5FF' },
];

export const getPortraitPalette = (name: string) => {
  const idx = (name.charCodeAt(0) + name.length) % PORTRAIT_PALETTES.length;
  return PORTRAIT_PALETTES[idx];
};
