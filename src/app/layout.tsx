import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { GAME_NAME } from '@/lib/constants';
import './globals.css';

const sans = Inter({ subsets: ['latin'], variable: '--font-sans-ui' });
const display = Playfair_Display({ subsets: ['latin'], variable: '--font-display-ui' });

export const metadata: Metadata = { title: GAME_NAME, description: 'Found a country, rule it for 30 years, and become the best president in the world.' };
export const viewport: Viewport = { themeColor: '#0a1226' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
