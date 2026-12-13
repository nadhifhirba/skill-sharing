import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Sedang offline · Kelas' };

export default function OfflinePage() {
  return (
    <section className="board" aria-labelledby="offline-title">
      <div className="empty empty--ticket">
        <h2 id="offline-title">Loket sedang tanpa sinyal</h2>
        <p>
          Kamu sedang offline. Tiket yang sudah kamu sobek tetap tersimpan di ponsel ini dan bisa dibuka di Tiket saya.
          Jadwal kelas yang baru muncul lagi begitu sinyal kembali.
        </p>
        <Link href="/bookings" className="btn-quiet">
          Buka Tiket saya
        </Link>
      </div>
    </section>
  );
}
