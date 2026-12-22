import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/bricolage-grotesque/standard.css';
import { Masthead } from '@/components/masthead';
import { StoreHydrator } from '@/components/store-hydrator';
import { SwRegister } from '@/components/sw-register';
import './globals.css';

export const metadata: Metadata = {
  title: 'Kelas, sobek stub untuk pesan tiket atau kursi',
  description:
    'Kelas menjual kursi workshop sebagai tiket: pilih kelas desain, kuliner, kopi atau batik, sobek stubnya, kursimu aman.',
  appleWebApp: { capable: true, title: 'Kelas', statusBarStyle: 'default' },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }], apple: '/icons/apple-touch-icon.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#d4f04c',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <a href="#content" className="skip-link">
          Lewati ke konten utama
        </a>
        <StoreHydrator />
        <SwRegister />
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
