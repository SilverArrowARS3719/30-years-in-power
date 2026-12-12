export interface AdvisorOption { id: string; name: string; gender: 'M' | 'F'; age: number; look: string; style: string }
export const ADVISORS: AdvisorOption[] = [
  { id: 'maya', name: 'Maya Tan', gender: 'F', age: 34, look: 'light brown, black bob, glasses, teal blazer', style: 'Sharp and organised. Reads every file twice.' },
  { id: 'daniel', name: 'Daniel Osei', gender: 'M', age: 45, look: 'dark brown, short fade, navy suit, red tie', style: 'Calm in a crisis. Never raises his voice.' },
  { id: 'arjun', name: 'Arjun Rao', gender: 'M', age: 38, look: 'brown, black hair, stubble, glasses, grey suit', style: 'The numbers man. Loves a spreadsheet.' },
  { id: 'elena', name: 'Elena Marquez', gender: 'F', age: 52, look: 'tan, silver-streaked black hair, red lipstick, crimson blazer', style: 'A veteran of five governments.' },
  { id: 'hiro', name: 'Hiro Sato', gender: 'M', age: 29, look: 'light East Asian, black dyed hair, rimless glasses, dark suit', style: 'Young, fast and online.' },
  { id: 'amira', name: 'Amira Hadid', gender: 'F', age: 41, look: 'light brown, headscarf, navy suit', style: 'A lawyer who spots every trap.' },
  { id: 'george', name: 'George Whitlam', gender: 'M', age: 67, look: 'pale, white hair, moustache, tweed coat', style: 'Old school. Has a story for everything.' },
  { id: 'sofia', name: 'Sofia Lindqvist', gender: 'F', age: 30, look: 'fair, long chestnut braid, black turtleneck', style: 'Blunt. Tells you what you do not want to hear.' },
];
export const advisorById = (id?: string) => ADVISORS.find((a) => a.id === id) ?? ADVISORS[0];
