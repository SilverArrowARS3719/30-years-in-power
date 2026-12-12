'use client';
import { useRef } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_AVATAR, type AvatarSpec } from '@/data/avatarParts';
import { parseFlag, type FlagSpec } from '@/data/flagCatalog';
import { upgrade, type Game } from '@/lib/sim';
import { ADVISORS } from '@/data/advisors';

export interface Profile {
  name: string;
  avatar: AvatarSpec;
  petId: string;
  petName: string;
  country: string;
  capital: string;
  flag: FlagSpec;
  animal: string;
  flower: string;
  colors: string[];
  advisorId: string;
  advisorName: string;
}

export type SetupStep = 'president' | 'staff' | 'pet' | 'country' | 'flag' | 'symbols' | 'ceremony' | 'tips' | 'game';
export interface Slot { profile: Profile; step: SetupStep; game: Game | null }

export const newProfile = (): Profile => ({
  name: '', avatar: { ...DEFAULT_AVATAR }, petId: 'retriever', petName: '', country: '', capital: '',
  flag: parseFlag('h3:navy,ivory,emerald|star:gold'), animal: 'eagle', flower: 'lotus', colors: ['navy', 'gold'], advisorId: ADVISORS[0].id, advisorName: ADVISORS[0].name,
});

interface Store {
  slots: (Slot | null)[];
  current: number | null;
  muted: boolean;
  musicOff: boolean;
  toggleMusic: () => void;
  open: (i: number) => void;
  start: (i: number) => void;
  quit: () => void;
  remove: (i: number) => void;
  update: (patch: Partial<Slot>) => void;
  setProfile: (patch: Partial<Profile>) => void;
  toggleMute: () => void;
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      slots: [null, null, null],
      current: null,
      muted: false,
      musicOff: false,
      toggleMusic: () => set({ musicOff: !get().musicOff }),
      open: (i) => set({ current: i }),
      start: (i) => set({ current: i, slots: get().slots.map((s, k) => (k === i ? { profile: newProfile(), step: 'president', game: null } : s)) }),
      quit: () => set({ current: null }),
      remove: (i) => set({ slots: get().slots.map((s, k) => (k === i ? null : s)) }),
      update: (patch) => set({ slots: get().slots.map((s, k) => (s && k === get().current ? { ...s, ...patch } : s)) }),
      setProfile: (patch) => set({ slots: get().slots.map((s, k) => (s && k === get().current ? { ...s, profile: { ...s.profile, ...patch } } : s)) }),
      toggleMute: () => set({ muted: !get().muted }),
    }),
    { name: 'btp-save', version: 2,
      // older saves get the new government fields and a chief of staff
      migrate: (old) => {
        const s = old as { slots: (Slot | null)[]; muted: boolean };
        return { ...s, slots: s.slots.map((x) => x && { ...x, profile: { ...newProfile(), ...x.profile }, game: x.game && upgrade(x.game) }) } as Store;
      }, partialize: (s) => ({ slots: s.slots, muted: s.muted, musicOff: s.musicOff }) as Store,
      // saves made before difficulty, projects and achievements
      merge: (stored, now) => {
        const s = { ...now, ...(stored as Partial<Store>) };
        return { ...s, slots: s.slots.map((x) => x && { ...x, game: x.game && upgrade(x.game) }) };
      } },
  ),
);

export const useCurrentSlot = () => useStore((s) => (s.current === null ? null : s.slots[s.current]));
/** Keeps the last slot while a screen animates out after quitting, so it never reads from null. */
export function useSlot() {
  const slot = useCurrentSlot();
  const last = useRef(slot);
  if (slot) last.current = slot;
  return slot ?? last.current;
}
