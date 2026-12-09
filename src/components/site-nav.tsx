'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSkillStore } from '@/lib/store';

const items = [
  { href: '/', label: 'Jelajah' },
  { href: '/create', label: 'Buka kelas' },
  { href: '/bookings', label: 'Tiket saya' },
];

export function SiteNav() {
  const pathname = usePathname();
  const held = useSkillStore((state) => state.bookings.length);
  return (
    <nav className="nav" aria-label="Navigasi utama">
      {items.map((item) => {
        const current = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className="nav-link"
            aria-current={current ? 'page' : undefined}
          >
            {item.label}
            {item.href === '/bookings' && held > 0 ? <span className="nav-count">{held}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
