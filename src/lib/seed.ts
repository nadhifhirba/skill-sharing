import type { Workshop } from './store';

export const workshopsSeed: Workshop[] = [
  {
    id: 'ui-ux-design-fundamentals',
    title: 'Dasar Desain UI/UX',
    mentor: 'Alya Ramadhani',
    category: 'Desain',
    description:
      'Belajar menyusun flow pengguna, membuat wireframe, dan prototipe Figma untuk produk digital yang lebih nyaman dipakai.',
    price: 345000,
    duration: 180,
    maxParticipants: 18,
    enrolled: 15,
    date: '2026-12-12',
    time: '13:00',
    location: 'Kemang, Jakarta Selatan',
    venue: 'Ruang Temu Kemang, Jl. Kemang Raya 45',
    image:
      'https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=1200&q=80',
    tags: ['Figma', 'Wireframe', 'Cara Pikir Produk'],
  },
  {
    id: 'fotografi-mobile',
    title: 'Fotografi Mobile untuk UMKM',
    mentor: 'Bima Pratama',
    category: 'Fotografi',
    description:
      'Pelajari komposisi, pencahayaan alami, dan cara memotret produk dengan smartphone agar lebih siap jual di marketplace.',
    price: 245000,
    duration: 150,
    maxParticipants: 20,
    enrolled: 9,
    date: '2026-12-13',
    time: '10:00',
    location: 'Dago, Bandung',
    venue: 'Studio Cahaya Dago, Jl. Ir. H. Juanda 380',
    image:
      'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=1200&q=80',
    tags: ['Komposisi', 'Pencahayaan', 'Produk'],
  },
  {
    id: 'masak-rendang-autentik',
    title: 'Masak Rendang Autentik',
    mentor: 'Ibu Sari Minang',
    category: 'Kuliner',
    description:
      'Workshop memasak rendang dari bumbu dasar sampai teknik slow-cook supaya rasa lebih pekat, empuk, dan tahan lama.',
    price: 385000,
    duration: 240,
    maxParticipants: 12,
    enrolled: 12,
    date: '2026-12-19',
    time: '13:00',
    location: 'Padang Barat, Padang',
    venue: 'Dapur Uni Sari, Jl. Hang Tuah 12',
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80',
    tags: ['Masakan Padang', 'Rempah', 'Masak Lambat'],
  },
  {
    id: 'batik-making-creativity',
    title: 'Membatik dan Merancang Motif',
    mentor: 'Raka Wirawan',
    category: 'Seni',
    description:
      'Mengenal filosofi motif, latihan canting, dan membuat kain batik sederhana yang bisa dibawa pulang.',
    price: 295000,
    duration: 210,
    maxParticipants: 15,
    enrolled: 13,
    date: '2026-12-20',
    time: '09:30',
    location: 'Prawirotaman, Yogyakarta',
    venue: 'Sanggar Canting Prawirotaman, Jl. Prawirotaman II 18',
    image:
      'https://images.unsplash.com/photo-1600369672770-985fd30004eb?auto=format&fit=crop&w=1200&q=80',
    tags: ['Canting', 'Motif', 'Budaya'],
  },
  {
    id: 'public-speaking-confidence',
    title: 'Berani Bicara di Depan Umum',
    mentor: 'Nadira Putri',
    category: 'Komunikasi',
    description:
      'Latihan membuka presentasi, mengatur intonasi, dan mengatasi grogi agar tampil lebih percaya diri di depan audiens.',
    price: 275000,
    duration: 120,
    maxParticipants: 24,
    enrolled: 16,
    date: '2026-12-17',
    time: '18:30',
    location: 'Gubeng, Surabaya',
    venue: 'Aula Suara Gubeng, Jl. Raya Gubeng 61',
    image:
      'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
    tags: ['Presentasi', 'Bercerita', 'Percaya Diri'],
  },
  {
    id: 'coding-for-kids',
    title: 'Coding Anak dengan Scratch',
    mentor: 'Dimas Setiawan',
    category: 'Anak',
    description:
      'Kelas interaktif untuk anak belajar logika pemrograman lewat Scratch, puzzle, dan mini game yang menyenangkan.',
    price: 195000,
    duration: 90,
    maxParticipants: 16,
    enrolled: 7,
    date: '2026-12-26',
    time: '10:30',
    location: 'Tembalang, Semarang',
    venue: 'Lab Kecil Tembalang, Jl. Banjarsari Raya 7',
    image:
      'https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=1200&q=80',
    tags: ['Scratch', 'Logika', 'Anak'],
  },
  {
    id: 'barista-basics',
    title: 'Dasar Barista dan Latte Art',
    mentor: 'Maya Kurnia',
    category: 'Kopi',
    description:
      'Mengenal espresso, frothing susu, dan latihan latte art dasar untuk membuat kopi terasa lebih profesional.',
    price: 325000,
    duration: 180,
    maxParticipants: 14,
    enrolled: 10,
    date: '2026-12-16',
    time: '14:00',
    location: 'Canggu, Bali',
    venue: 'Kedai Ombak Canggu, Jl. Batu Bolong 88',
    zone: 'WITA',
    image:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1200&q=80',
    tags: ['Espresso', 'Latte Art', 'Kopi'],
  },
  {
    id: 'financial-literacy-smart-money',
    title: 'Melek Uang untuk Anak Muda',
    mentor: 'Tari Anindya',
    category: 'Keuangan',
    description:
      'Belajar budgeting, dana darurat, dan strategi investasi dasar agar pengelolaan uang lebih rapi dan terencana.',
    price: 145000,
    duration: 100,
    maxParticipants: 30,
    enrolled: 21,
    date: '2026-12-23',
    time: '19:30',
    location: 'Online',
    venue: 'Tautan Zoom dikirim mentor sehari sebelum kelas',
    image:
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80',
    tags: ['Anggaran', 'Investasi', 'Dana Darurat'],
  },
];

const SEED_ANCHOR = '2026-12-21';
const DAY = 86_400_000;

const seedDates = new Map(workshopsSeed.map((item) => [item.id, item.date]));

export function seedDateFor(id: string, today: string): string | undefined {
  const original = seedDates.get(id);
  if (!original || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return undefined;
  const shift = Date.parse(`${today}T00:00:00Z`) - Date.parse(`${SEED_ANCHOR}T00:00:00Z`);
  return new Date(Date.parse(`${original}T00:00:00Z`) + Math.round(shift / DAY) * DAY).toISOString().slice(0, 10);
}
