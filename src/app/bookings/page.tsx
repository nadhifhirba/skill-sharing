'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { clock, codeFor, dateParts, moment, rupiah } from '@/lib/format';
import { useSkillStore } from '@/lib/store';

export default function BookingsPage() {
  const bookings = useSkillStore((state) => state.bookings);
  const total = useMemo(() => bookings.reduce((sum, booking) => sum + booking.price, 0), [bookings]);

  return (
    <section className="bookings">
      <div className="bookings-head">
        <h1>Tiket saya</h1>
        {bookings.length ? (
          <dl className="bookings-meta">
            <div>
              <dt>Kursi dipegang</dt>
              <dd>{bookings.length}</dd>
            </div>
            <div>
              <dt>Dibayar di lokasi</dt>
              <dd>{rupiah(total)}</dd>
            </div>
          </dl>
        ) : null}
      </div>

      {bookings.length ? (
        <ul className="ticket-list">
          {bookings.map((booking) => {
            const date = dateParts(booking.date);
            return (
              <li key={booking.id}>
                <article className="tk tk--wide">
                  <div className="tk-top">
                    <div className="tk-meta">
                      <span>{booking.category}</span>
                      <span className="fig">{codeFor(booking.id)}</span>
                    </div>
                    <h2 className="tk-title">
                      <Link href={`/workshop/${booking.workshopId}`} className="tk-link">
                        {booking.title}
                      </Link>
                    </h2>
                    <p className="tk-who">Dipandu {booking.mentor}</p>
                    <dl className="tk-facts">
                      <div>
                        <dt>Hari</dt>
                        <dd>
                          {date.day}, {date.long}
                        </dd>
                      </div>
                      <div>
                        <dt>Jam</dt>
                        <dd>{clock(booking.time)} WIB</dd>
                      </div>
                      <div>
                        <dt>Tempat</dt>
                        <dd>{booking.location}</dd>
                      </div>
                      <div>
                        <dt>Disobek</dt>
                        <dd>{moment(booking.bookedAt)}</dd>
                      </div>
                    </dl>
                  </div>
                  <div className="stub" data-held="true">
                    <div className="stub-seat">
                      <span className="stub-cap">Kursi</span>
                      <span className="stub-no">{booking.seat ?? '-'}</span>
                    </div>
                    <div className="stub-info">
                      <span className="stub-price">{rupiah(booking.price)}</span>
                      <span className="stub-left">Bayar di lokasi</span>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty empty--ticket">
          <h2>Belum ada tiket</h2>
          <p>Kursi pertamamu menunggu. Sobek satu stub di halaman kelas dan tiketnya muncul di sini.</p>
          <Link href="/" className="btn-quiet">
            Pilih kelas
          </Link>
        </div>
      )}
    </section>
  );
}
