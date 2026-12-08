import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Alegreya, IBM_Plex_Mono, Libre_Bodoni } from 'next/font/google';
import { SiteNav } from '@/components/site-nav';
import './globals.css';

const bodoni = Libre_Bodoni({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-bodoni',
  display: 'swap',
});

const alegreya = Alegreya({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-piazzolla',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Skill Sharing, tiket kelas',
  description:
    'Pesan satu kursi di bengkel desain, fotografi, masak, atau kopi, lalu bawa tiketnya pulang.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f5f0e4',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${bodoni.variable} ${alegreya.variable} ${plexMono.variable}`}>
      <body>
        <a href="#content" className="skip-link">
          Lewati ke konten utama
        </a>
        <div className="shell">
          <header className="site-head">
            <Link href="/" className="wordmark" aria-label="Skill Sharing, ke beranda">
              Skill Sharing
            </Link>
            <SiteNav />
          </header>
          <main id="content" tabIndex={-1}>
            {children}
          </main>
          <footer className="foot">
            <p>Tiket kelas dari mentor di Jakarta, Bandung, Yogyakarta, dan Bali.</p>
            <p>2026</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
