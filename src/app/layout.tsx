import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource/libre-bodoni/latin-400.css';
import '@fontsource/libre-bodoni/latin-700.css';
import '@fontsource/alegreya-sans/latin-400.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import { Masthead } from '@/components/masthead';
import { StoreHydrator } from '@/components/store-hydrator';
import './globals.css';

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
    <html lang="id">
      <body>
        <a href="#content" className="skip-link">
          Lewati ke konten utama
        </a>
        <StoreHydrator />
        <div className="shell">
          <Masthead />
          <main id="content" tabIndex={-1}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
