'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { workshopsSeed } from './seed';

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
  bookedAt: string;
  seat?: number;
  holder?: string;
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
  enrollWorkshop: (workshopId: string, holder: string) => { success: boolean; message: string };
  cancelBooking: (bookingId: string) => void;
  createWorkshop: (workshop: WorkshopInput) => string;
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
      enrollWorkshop: (workshopId, holder) => {
        const workshop = get().workshops.find((item) => item.id === workshopId);

        if (!workshop) {
          return { success: false, message: 'Kelas tidak ditemukan.' };
        }

        const alreadyBooked = get().bookings.some((booking) => booking.workshopId === workshopId);
        if (alreadyBooked) {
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
          bookedAt: new Date().toISOString(),
          seat: workshop.enrolled + 1,
          holder: holder.trim(),
        };

        set((state) => ({
          workshops: state.workshops.map((item) =>
            item.id === workshopId ? { ...item, enrolled: item.enrolled + 1 } : item,
          ),
          bookings: [booking, ...state.bookings],
        }));

        return { success: true, message: 'Stub tersobek, kursimu aman.' };
      },
      cancelBooking: (bookingId) => {
        const booking = get().bookings.find((item) => item.id === bookingId);
        if (!booking) return;
        set((state) => ({
          workshops: state.workshops.map((item) =>
            item.id === booking.workshopId ? { ...item, enrolled: Math.max(0, item.enrolled - 1) } : item,
          ),
          bookings: state.bookings.filter((item) => item.id !== bookingId),
        }));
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
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
