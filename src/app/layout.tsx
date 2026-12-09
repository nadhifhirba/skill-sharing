import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Alegreya_Sans, Libre_Bodoni } from 'next/font/google';
import { SiteNav } from '@/components/site-nav';
import { StoreHydrator } from '@/components/store-hydrator';
import './globals.css';

const bodoni = Libre_Bodoni({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-bodoni',
  display: 'swap',
});

const alegreya = Alegreya_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-alegreya',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Kelas, sobek stub untuk pesan kursi',
  description:
    'Kelas menjual kursi workshop sebagai tiket: pilih kelas desain, kuliner, kopi atau batik, sobek stubnya, kursimu aman.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#e6007e',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${bodoni.variable} ${alegreya.variable}`}>
      <body>
        <a href="#content" className="skip-link">
          Lewati ke konten utama
        </a>
        <StoreHydrator />
        <div className="shell">
          <header className="site-head">
            <Link href="/" className="wordmark" aria-label="Kelas, ke beranda">
              Kelas
            </Link>
            <SiteNav />
          </header>
          <main id="content" tabIndex={-1}>
            {children}
          </main>
          <footer className="foot">
            <p>Tirai naik tiap akhir pekan di Jakarta, Bandung, Yogyakarta, dan Bali.</p>
            <p>Kelas, Desember 2026</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
