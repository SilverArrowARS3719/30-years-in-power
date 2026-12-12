export const COLORS: Record<string, string> = {
  navy: '#14284b', blue: '#1f5fbf', sky: '#6bb6e8', ice: '#cfe9f5', cobalt: '#1d46a8', indigo: '#322a7d',
  turquoise: '#1fb5b0', teal: '#11777c', aqua: '#66cfc3', mint: '#a9e2c2', lagoon: '#2a9d8f',
  green: '#1f8a45', forest: '#1d5434', moss: '#5a7a3a', olive: '#7a7a2e', emerald: '#0f8f68', jade: '#2e8b72', lime: '#8cc63f',
  red: '#c8202f', crimson: '#a01535', maroon: '#741b2c', burgundy: '#5e1224', coral: '#f4735f', rose: '#d65c7a',
  pink: '#f0a0bc', magenta: '#b92d78', plum: '#6b2a5c', purple: '#5b3b8c', violet: '#7d5bc4', lavender: '#b9a7e0', periwinkle: '#8f9fe0',
  orange: '#e8701a', tangerine: '#f58a22', saffron: '#f2a01e', amber: '#d8901b', gold: '#e5b93b', yellow: '#f4d02e',
  mustard: '#c9a125', ochre: '#b9772a', terracotta: '#b8593a', rust: '#9c4421', copper: '#b06a43', brown: '#6b4128',
  sand: '#d9c08f', cream: '#f1e6c8', ivory: '#f7f2e2', white: '#ffffff', silver: '#c5ccd6', grey: '#7d8490',
  slate: '#4a5768', charcoal: '#2b2f36', black: '#0c0c10',
};

export const PATTERNS = [
  'solid', 'h2', 'h3', 'v2', 'v3', 'hstripes', 'nordic', 'cross', 'saltire', 'diagonal', 'chevron',
  'canton', 'quartered', 'border', 'disc', 'waves', 'hoist', 'base', 'pall', 'sunrays',
] as const;
export type Pattern = (typeof PATTERNS)[number];

export const EMBLEMS = [
  'none', 'star', 'sun', 'moon', 'griffin', 'eagle', 'lion', 'wolf', 'stag', 'horse', 'elephant', 'bear', 'tiger', 'panda',
  'turtle', 'camel', 'ram', 'dragon', 'serpent', 'swan', 'crane', 'heron', 'bird', 'hummingbird', 'toucan', 'falcon',
  'condor', 'penguin', 'crab', 'jellyfish', 'whale', 'dolphin', 'shell', 'pearl', 'coral', 'rabbit', 'cat', 'fox', 'koala',
  'oak', 'pine', 'palm', 'baobab', 'fern', 'wheat', 'grapes', 'coffee', 'lotus', 'flower', 'rose', 'sunflower', 'shamrock',
  'maple', 'tree', 'mountain', 'volcano', 'river', 'snowflake', 'flame', 'drop', 'anchor', 'sail', 'galleon', 'canoe',
  'lighthouse', 'compass', 'bridge', 'tower', 'temple', 'castle', 'crown', 'key', 'bell', 'candle', 'harp', 'gear',
  'hammer', 'daggers', 'arrow', 'shield', 'helmet', 'feather', 'gem', 'umbrella', 'scarab', 'boomerang', 'statue',
  'cairn', 'mask', 'throne', 'knot', 'starfish', 'owl',
] as const;
export type Emblem = (typeof EMBLEMS)[number];

export type FlagPos = 'c' | 'hoist' | 'canton' | 'fly' | 'top' | 'bottom';
export interface FlagSpec {
  pattern: Pattern;
  colors: string[]; // palette keys or hex
  emblem: Emblem;
  emblemColor: string;
  pos: FlagPos;
  size: number; // 0.5..1.6
  count: number; // 1..12
  at?: [number, number]; // emblem dragged by the player, in 300x200 flag units (overrides pos)
  strokes?: Stroke[]; // hand-drawn by the player
}
export interface Stroke { d: string; c: string; w: number; fill?: boolean }

export const hex = (c: string) => COLORS[c] ?? c;

/** "h3:red,white,red|star:gold@hoist*0.8x5" */
export function parseFlag(code: string): FlagSpec {
  const [field, mark] = code.split('|');
  const [pattern, colors] = field.split(':');
  const m = /^(\w+):(#?\w+)(?:@(\w+))?(?:\*([\d.]+))?(?:x(\d+))?$/.exec(mark ?? '');
  return {
    pattern: pattern as Pattern,
    colors: colors.split(','),
    emblem: (m?.[1] ?? 'none') as Emblem,
    emblemColor: m?.[2] ?? 'white',
    pos: (m?.[3] ?? 'c') as FlagPos,
    size: m?.[4] ? Number(m[4]) : 1,
    count: m?.[5] ? Number(m[5]) : 1,
  };
}
