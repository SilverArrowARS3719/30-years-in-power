'use client';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { useEffect } from 'react';
import { useCurrentSlot } from '@/store/game';
import { sfx } from '@/lib/sound';
import { startMusic } from '@/lib/music';
import Title from './screens/Title';
import { CeremonyScreen, CountryScreen, FlagScreen, PetScreen, PresidentScreen, StaffScreen, SymbolsScreen } from './screens/Setup';
import GameShell from './screens/GameShell';

export default function App() {
  const slot = useCurrentSlot();
  const step = slot?.step ?? 'title';
  const screen = step === 'tips' ? 'game' : step;

  useEffect(() => {
    const click = (e: MouseEvent) => { if ((e.target as Element).closest?.('button')) { startMusic(); sfx.click(); } };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [screen]);

  const Screen = { title: Title, president: PresidentScreen, staff: StaffScreen, pet: PetScreen, country: CountryScreen, flag: FlagScreen, symbols: SymbolsScreen, ceremony: CeremonyScreen, game: GameShell }[screen];
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        <motion.main key={screen} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
          <Screen />
        </motion.main>
      </AnimatePresence>
    </MotionConfig>
  );
}
