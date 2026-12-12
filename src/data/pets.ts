export interface PetKind { id: string; label: string; body: 'quad' | 'bird' | 'shell' | 'spiky'; fur: string; belly: string; ears: 'point' | 'flop' | 'long' | 'round' | 'none'; tail: 'thin' | 'curl' | 'bushy' | 'stub'; sound: string }
export const PETS: PetKind[] = [
  { id: 'tabby', label: 'Tabby cat', body: 'quad', fur: '#c98a4b', belly: '#f3dcc0', ears: 'point', tail: 'thin', sound: 'purrs' },
  { id: 'blackcat', label: 'Black cat', body: 'quad', fur: '#2b2b33', belly: '#45454f', ears: 'point', tail: 'thin', sound: 'purrs' },
  { id: 'retriever', label: 'Golden retriever', body: 'quad', fur: '#e0ad55', belly: '#f5dca6', ears: 'flop', tail: 'bushy', sound: 'wags its tail' },
  { id: 'corgi', label: 'Corgi', body: 'quad', fur: '#d6822f', belly: '#fff3e0', ears: 'point', tail: 'stub', sound: 'wiggles' },
  { id: 'husky', label: 'Husky', body: 'quad', fur: '#6c7686', belly: '#f4f6fa', ears: 'point', tail: 'curl', sound: 'howls happily' },
  { id: 'fox', label: 'Fennec fox', body: 'quad', fur: '#e8a45c', belly: '#fbe9cf', ears: 'long', tail: 'bushy', sound: 'chirps' },
  { id: 'redpanda', label: 'Red panda', body: 'quad', fur: '#a8441f', belly: '#3b1d14', ears: 'round', tail: 'bushy', sound: 'squeaks' },
  { id: 'rabbit', label: 'Rabbit', body: 'quad', fur: '#e9e4dc', belly: '#ffffff', ears: 'long', tail: 'stub', sound: 'thumps' },
  { id: 'parrot', label: 'Parrot', body: 'bird', fur: '#d4273a', belly: '#f4c51f', ears: 'none', tail: 'thin', sound: 'repeats your slogan' },
  { id: 'tortoise', label: 'Tortoise', body: 'shell', fur: '#7a9a4a', belly: '#5d4a22', ears: 'none', tail: 'stub', sound: 'nods slowly' },
  { id: 'hedgehog', label: 'Hedgehog', body: 'spiky', fur: '#7b5a3a', belly: '#ecd5b0', ears: 'round', tail: 'stub', sound: 'snuffles' },
];
export const petById = (id: string) => PETS.find((p) => p.id === id) ?? PETS[0];
