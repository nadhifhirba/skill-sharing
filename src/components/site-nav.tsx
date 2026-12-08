'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Jelajah' },
  { href: '/create', label: 'Buka kelas' },
  { href: '/bookings', label: 'Tiket saya' },
];

export function SiteNav() {
  const pathname = usePathname();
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
          </Link>
        );
      })}
    </nav>
  );
}
