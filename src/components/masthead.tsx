'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { dayLabel } from '@/lib/format';
import { useTodayWIB } from '@/lib/today';
import { useSkillStore } from '@/lib/store';
import { Wordmark } from './logo';

export function Masthead() {
  const pathname = usePathname();
  const home = pathname === '/';
  const held = useSkillStore((state) => state.bookings.length);
  const today = useTodayWIB();
  const word = (
    <Link href="/" className="mast-word" aria-label="Kelas, ke beranda">
      <Wordmark />
    </Link>
  );
  return (
    <header className="mast" data-home={home ? 'true' : undefined}>
      {home ? <h1 className="mast-h">{word}</h1> : <p className="mast-h">{word}</p>}
      <nav className="mast-bar" aria-label="Navigasi utama">
        <Link href="/create" className="mast-link" aria-current={pathname.startsWith('/create') ? 'page' : undefined}>
          Buka kelas
        </Link>
        <time className="mast-date fig" dateTime={today || undefined}>
          {today ? dayLabel(today) : '\u00a0'}
        </time>
        <Link
          href="/bookings"
          className="mast-link mast-link--end"
          aria-current={pathname.startsWith('/bookings') ? 'page' : undefined}
        >
          Tiket saya
          {held > 0 ? <span className="mast-count fig">{held}</span> : null}
        </Link>
      </nav>
    </header>
  );
}
