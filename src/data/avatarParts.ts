export interface AvatarSpec {
  gender: 'M' | 'F';
  age: number;
  skin: string;
  face: number;
  eyes: number;
  eyeColor: string;
  brows: number;
  nose: number;
  mouth: number;
  lipColor: string | null;
  facialHair: number;
  hair: number;
  hairColor: string;
  glasses: number;
  hat: number;
  hatColor: string;
  shirt: number;
  shirtColor: string;
  neckwear: number;
  neckColor: string;
  bottom: number;
  bottomColor: string;
  coat: number;
  coatColor: string;
  sockColor: string;
  shoes: number;
  shoeColor: string;
}

export const SKINS = ['#fbe0d0', '#f5d0b5', '#ecbf9d', '#e0ac86', '#d29b72', '#c28a60', '#ad744c', '#97603d', '#7d4c31', '#673c27', '#522f20', '#402418'];
export const HAIR_COLORS = ['#141011', '#2e1d14', '#4a2e1c', '#6b4226', '#8d5a2b', '#b5813f', '#d9b36a', '#efd9a0', '#a8432a', '#8a8d93', '#c9ccd1', '#f1f1ee', '#5b3b8c', '#1f6f9f'];
export const EYE_COLORS = ['#3b2314', '#6a4323', '#7a6a2f', '#3f7d4e', '#3a6ea5', '#7b8794'];
export const CLOTH = ['#14284b', '#1f2937', '#0c0c10', '#4a5768', '#8b95a5', '#f5f3ee', '#d9c08f', '#6b4128', '#741b2c', '#c8202f', '#e8701a', '#e5b93b', '#1d5434', '#1f8a45', '#11777c', '#6bb6e8', '#1f5fbf', '#5b3b8c', '#b92d78', '#f0a0bc'];

export const FACES = ['Oval', 'Round', 'Square', 'Heart', 'Long', 'Diamond'];
export const EYES = ['Almond', 'Round', 'Narrow', 'Hooded', 'Upturned'];
export const BROWS = ['Soft', 'Straight', 'Arched', 'Thick'];
export const NOSES = ['Button', 'Straight', 'Roman', 'Wide', 'Narrow', 'Upturned', 'Hooked', 'Flat'];
export const MOUTHS = ['Smile', 'Big grin', 'Neutral', 'Confident', 'Full lips'];
export const LIPS = [null, '#b4535a', '#c8202f', '#9b2c4d', '#d9777a'];
export const FACIAL_HAIR = ['None', 'Stubble', 'Moustache', 'Big moustache', 'Goatee', 'Short beard', 'Long beard'];
export const HAIR = ['Bald', 'Buzz cut', 'Short side part', 'Slick back', 'Quiff', 'Curly short', 'Afro', 'Man bun', 'Receding', 'Pompadour', 'Pixie', 'Bob', 'Long straight', 'Long wavy', 'Curly long', 'Braids', 'Updo', 'Ponytail', 'Dreadlocks'];
export const GLASSES = ['None', 'Round', 'Square', 'Rimless', 'Aviators', 'Cat eye', 'Sunglasses'];
export const HATS = ['None', 'Cap', 'Beret', 'Fedora', 'Turban', 'Headscarf', 'Fur hat', 'Crown', 'Sun hat'];
export const SHIRTS = ['Dress shirt', 'Polo', 'Turtleneck', 'Blouse', 'Sweater', 'Robe'];
export const NECKWEAR = ['None', 'Tie', 'Bow tie', 'Scarf', 'Necklace', 'Sash'];
export const BOTTOMS = ['Suit trousers', 'Jeans', 'Pencil skirt', 'Long skirt', 'Shorts'];
export const COATS = ['None', 'Suit jacket', 'Blazer', 'Long coat', 'Military', 'Parka', 'Vest'];
export const SHOES = ['Oxfords', 'Loafers', 'Boots', 'Heels', 'Sneakers'];

export const DEFAULT_AVATAR: AvatarSpec = {
  gender: 'M', age: 45, skin: SKINS[4], face: 0, eyes: 0, eyeColor: EYE_COLORS[0], brows: 0, nose: 1, mouth: 0, lipColor: null,
  facialHair: 0, hair: 2, hairColor: HAIR_COLORS[1], glasses: 0, hat: 0, hatColor: CLOTH[0], shirt: 0, shirtColor: CLOTH[5],
  neckwear: 1, neckColor: CLOTH[9], bottom: 0, bottomColor: CLOTH[0], coat: 1, coatColor: CLOTH[0], sockColor: CLOTH[2], shoes: 0, shoeColor: CLOTH[2],
};

/** Deterministic random generator for seeded content (crowds, new leaders). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomAvatar(seed: number, gender?: 'M' | 'F'): AvatarSpec {
  const r = rng(seed);
  const n = (len: number) => Math.floor(r() * len);
  const pick = <T,>(list: T[]) => list[n(list.length)];
  const g = gender ?? (r() < 0.5 ? 'F' : 'M');
  const female = g === 'F';
  return {
    gender: g, age: 20 + n(55), skin: pick(SKINS), face: n(FACES.length), eyes: n(EYES.length), eyeColor: pick(EYE_COLORS),
    brows: n(BROWS.length), nose: n(NOSES.length), mouth: n(MOUTHS.length), lipColor: female ? pick(LIPS) : null,
    facialHair: female || r() < 0.55 ? 0 : 1 + n(FACIAL_HAIR.length - 1),
    hair: female ? 10 + n(9) : n(10), hairColor: pick(HAIR_COLORS.slice(0, 11)),
    glasses: r() < 0.7 ? 0 : 1 + n(5), hat: r() < 0.85 ? 0 : pick([1, 2, 3]), hatColor: pick(CLOTH),
    shirt: female ? pick([0, 3, 4]) : pick([0, 1, 2, 4]), shirtColor: pick(CLOTH),
    neckwear: female ? pick([0, 4, 3]) : pick([0, 0, 1]), neckColor: pick(CLOTH),
    bottom: female ? pick([0, 1, 2, 3]) : pick([0, 1]), bottomColor: pick(CLOTH.slice(0, 9)),
    coat: pick([0, 0, 1, 2, 5, 6]), coatColor: pick(CLOTH), sockColor: pick(CLOTH), shoes: female ? pick([1, 2, 3, 4]) : pick([0, 1, 2, 4]), shoeColor: pick(CLOTH.slice(0, 9)),
  };
}

const colourWords: Record<string, string> = {
  navy: '#14284b', black: '#14141a', charcoal: '#2b2f36', grey: '#6b7280', white: '#f5f3ee', cream: '#efe4c4', ivory: '#f2ecd9',
  red: '#b81f2e', crimson: '#9d1532', maroon: '#741b2c', orange: '#e2701c', yellow: '#e8c32e', gold: '#d8a92f', green: '#1f7a45',
  olive: '#66692b', teal: '#11777c', blue: '#24559e', sky: '#6bb6e8', purple: '#5b3b8c', magenta: '#b92d78', pink: '#e98fad',
  brown: '#6b4128', sand: '#c9ad7a', emerald: '#0f8f68',
};

/** Turns a leader's text description into a consistent avatar. */
export function avatarFromLook(look: string, gender: 'M' | 'F', age: number, seed: number): AvatarSpec {
  const a = { ...randomAvatar(seed * 7919, gender), gender, age };
  const parts = look.split(',').map((p) => p.trim());
  const has = (re: RegExp) => re.test(look);
  const colourIn = (p: string) => Object.keys(colourWords).find((w) => new RegExp(`\\b${w}\\b`).test(p));
  const tone = parts[0];
  a.skin = SKINS[({ 'pale': 0, 'ruddy pale': 1, fair: 1, light: 3, olive: 4, tan: 5, 'light brown': 5, brown: 7, 'dark brown': 9 } as Record<string, number>)[tone] ?? 4];
  a.hairColor = HAIR_COLORS[has(/silver|white[- ](hair|braid|beard|combover|crewcut)/) ? 10 : has(/grey (hair|braid|bun|pompadour|goatee|combover)|receding grey|short grey|salt pepper|silver streaked/) ? 9 : has(/platinum|white blonde/) ? 7 : has(/blond|golden/) ? 6 : has(/ginger|red (bob|hair|braids|beard)/) ? 8 : has(/auburn|chestnut/) ? 4 : has(/purple/) ? 12 : has(/black/) ? 0 : 1];
  if (age > 68) a.hairColor = HAIR_COLORS[10];
  const hairRules: [RegExp, number][] = [[/bald|shaved head/, 0], [/buzz|crew|close crop|high fade|short fade/, 1], [/side[- ]parted|neat/, 2], [/slick|swept|combover/, 3], [/pompadour/, 9], [/curly blond|curls?\b|curly (black )?hair/, gender === 'F' ? 14 : 5], [/afro/, 6], [/man-bun/, 7], [/receding/, 8], [/pixie/, 10], [/bob/, 11], [/straight|long sleek|sleek black|long black hair/, 12], [/wavy/, gender === 'F' ? 13 : 4], [/braid/, 15], [/updo|bun\b/, 16], [/ponytail/, 17], [/dreadlocks/, 18], [/shoulder/, 11]];
  a.hair = hairRules.find(([re]) => re.test(look))?.[1] ?? (gender === 'F' ? 13 : 2);
  a.glasses = has(/rimless/) ? 3 : has(/round glasses/) ? 1 : has(/sunglasses/) ? 6 : has(/glasses/) ? 2 : 0;
  a.facialHair = gender === 'F' ? 0 : has(/(long|full).*beard/) ? 6 : has(/beard/) ? 5 : has(/goatee/) ? 4 : has(/thick.*moustache/) ? 3 : has(/moustache/) ? 2 : has(/stubble/) ? 1 : 0;
  a.hat = has(/headscarf|headwrap/) ? 5 : has(/turban/) ? 4 : has(/fur hat/) ? 6 : has(/beret/) ? 2 : has(/sun hat|straw hat|cowboy|brim hat/) ? 8 : has(/bowler|felt hat/) ? 3 : has(/cap\b/) ? 1 : 0;
  a.face = has(/square jaw/) ? 2 : has(/round face|stocky|broad/) ? 1 : has(/high cheekbones/) ? 5 : a.face;
  if (has(/hooked nose/)) a.nose = 6;
  if (has(/big nose/)) a.nose = 3;
  if (has(/blue eyes/)) a.eyeColor = EYE_COLORS[4];
  if (has(/heavy brows|bushy/)) a.brows = 3;
  if (has(/red lipstick/)) a.lipColor = LIPS[2];
  a.shirt = has(/turtleneck/) ? 2 : has(/sweater/) ? 4 : has(/robe|gown|wrap\b|cloak/) ? 5 : gender === 'F' ? 3 : 0;
  a.neckwear = has(/tie\b/) ? 1 : has(/scarf\b/) && !has(/headscarf/) ? 3 : has(/necklace|pearl|brooch|earrings/) ? 4 : gender === 'M' && has(/suit/) ? 1 : 0;
  a.coat = has(/vest\b/) ? 6 : has(/coat|cloak/) ? 3 : has(/uniform|military/) ? 4 : has(/fur coat|parka/) ? 5 : has(/blazer/) ? 2 : has(/suit|jacket/) ? 1 : 0;
  a.bottom = gender === 'F' && has(/dress|gown|skirt|wrap\b/) ? 3 : gender === 'F' ? 2 : 0;
  for (const p of parts.slice(1)) {
    const c = colourIn(p);
    if (!c) continue;
    const col = colourWords[c];
    if (/suit|blazer|jacket|coat|cloak|uniform|vest/.test(p)) { a.coatColor = col; a.bottomColor = col; }
    else if (/dress|gown|robe|wrap\b/.test(p)) { a.shirtColor = col; a.bottomColor = col; }
    else if (/shirt|turtleneck|sweater|blouse|hoodie/.test(p)) a.shirtColor = col;
    else if (/tie\b|scarf\b/.test(p)) a.neckColor = col;
    else if (/hat|cap|headwrap|headband|turban/.test(p)) a.hatColor = col;
  }
  return a;
}
