'use client';

import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { seedDateFor, workshopsSeed } from './seed';
import type { Zone } from './format';

export type Workshop = {
  id: string;
  title: string;
  mentor: string;
  category: string;
  description: string;
  price: number;
  duration: number;
  maxParticipants: number;
  enrolled: number;
  rating?: number;
  date: string;
  time: string;
  location: string;
  venue?: string;
  zone?: Zone;
  image: string;
  tags: string[];
};

export type Booking = {
  id: string;
  workshopId: string;
  title: string;
  mentor: string;
  category: string;
  price: number;
  date: string;
  time: string;
  location: string;
  venue?: string;
  zone?: Zone;
  duration?: number;
  bookedAt: string;
  seat?: number;
  holder?: string;
  guestOf?: string;
};

export type WorkshopInput = Omit<
  Workshop,
  'id' | 'enrolled'
> & {
  tags: string[];
};

type SkillStore = {
  workshops: Workshop[];
  bookings: Booking[];
  waitlist: string[];
  toggleWait: (workshopId: string) => void;
  enrollWorkshop: (workshopId: string, holder: string, guestOf?: string) => { success: boolean; message: string };
  cancelBooking: (bookingId: string) => void;
  createWorkshop: (workshop: WorkshopInput) => string;
  rebaseSeed: (today: string) => void;
};

const createId = (title: string) => {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  return `${slug || 'workshop'}-${crypto.randomUUID().slice(0, 8)}`;
};

export const useSkillStore = create<SkillStore>()(
  persist(
    (set, get) => ({
      workshops: workshopsSeed,
      bookings: [],
      waitlist: [],
      toggleWait: (workshopId) =>
        set((state) => ({
          waitlist: state.waitlist.includes(workshopId)
            ? state.waitlist.filter((id) => id !== workshopId)
            : [...state.waitlist, workshopId],
        })),
      enrollWorkshop: (workshopId, holder, guestOf) => {
        const workshop = get().workshops.find((item) => item.id === workshopId);

        if (!workshop) {
          return { success: false, message: 'Kelas tidak ditemukan.' };
        }

        const host = guestOf ? get().bookings.find((booking) => booking.id === guestOf) : undefined;
        if (guestOf && !host) {
          return { success: false, message: 'Tiketmu untuk kelas ini sudah tidak ada.' };
        }
        const alreadyBooked = get().bookings.some((booking) => booking.workshopId === workshopId && !booking.guestOf);
        if (alreadyBooked && !host) {
          return { success: false, message: 'Kamu sudah memegang tiket kelas ini.' };
        }

        if (workshop.enrolled >= workshop.maxParticipants) {
          return { success: false, message: 'Semua kursi kelas ini sudah terjual.' };
        }

        const booking: Booking = {
          id: crypto.randomUUID(),
          workshopId: workshop.id,
          title: workshop.title,
          mentor: workshop.mentor,
          category: workshop.category,
          price: workshop.price,
          date: workshop.date,
          time: workshop.time,
          location: workshop.location,
          venue: workshop.venue,
          zone: workshop.zone,
          duration: workshop.duration,
          bookedAt: new Date().toISOString(),
          seat: workshop.enrolled + 1,
          holder: holder.trim(),
          guestOf: host?.id,
        };

        set((state) => ({
          workshops: state.workshops.map((item) =>
            item.id === workshopId ? { ...item, enrolled: item.enrolled + 1 } : item,
          ),
          bookings: [booking, ...state.bookings],
        }));

        return {
          success: true,
          message: host ? `Kursi ${booking.seat} dipegang untuk ${booking.holder}.` : 'Stub tersobek, kursimu aman.',
        };
      },
      cancelBooking: (bookingId) => {
        const booking = get().bookings.find((item) => item.id === bookingId);
        if (!booking) return;
        set((state) => ({
          workshops: state.workshops.map((item) =>
            item.id === booking.workshopId ? { ...item, enrolled: Math.max(0, item.enrolled - 1) } : item,
          ),
          bookings: state.bookings
            .filter((item) => item.id !== bookingId)
            .map((item) => (item.guestOf === bookingId ? { ...item, guestOf: undefined } : item)),
        }));
      },
      rebaseSeed: (today) => {
        const state = get();
        const workshops = state.workshops.map((item) => {
          const date = seedDateFor(item.id, today);
          return date && date !== item.date ? { ...item, date } : item;
        });
        const bookings = state.bookings.map((item) => {
          const date = seedDateFor(item.workshopId, today);
          return date && date !== item.date ? { ...item, date } : item;
        });
        const changed =
          workshops.some((item, i) => item !== state.workshops[i]) || bookings.some((item, i) => item !== state.bookings[i]);
        if (changed) set({ workshops, bookings });
      },
      createWorkshop: (workshop) => {
        const id = createId(workshop.title);
        const newWorkshop: Workshop = {
          ...workshop,
          id,
          enrolled: 0,
        };

        set((state) => ({
          workshops: [newWorkshop, ...state.workshops],
        }));

        return id;
      },
    }),
    {
      name: 'kelas-tiket',
      version: 2,
      migrate: (persisted, version) => {
        const state = persisted as Pick<SkillStore, 'workshops' | 'bookings'>;
        if (version < 2 && state?.workshops) {
          const tags = new Map(workshopsSeed.map((item) => [item.id, item.tags]));
          state.workshops = state.workshops.map((item) => (tags.has(item.id) ? { ...item, tags: tags.get(item.id)! } : item));
        }
        return state as SkillStore;
      },
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export function useStoreReady() {
  return useSyncExternalStore(
    (notify) => useSkillStore.persist.onFinishHydration(notify),
    () => useSkillStore.persist.hasHydrated(),
    () => false,
  );
}
