'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { Barcode, Stamp } from '@/components/ticket';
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
              <dt>Nilai tiket</dt>
              <dd>{rupiah(total)}</dd>
            </div>
          </dl>
        ) : null}
      </div>

      {bookings.length ? (
        <ul className="ticket-list">
          {bookings.map((booking, i) => {
            const date = dateParts(booking.date);
            const code = codeFor(booking.id);
            return (
              <li key={i}>
                <article className="ticket issued">
                  <div className="ticket-body">
                    <div className="ticket-top">
                      <p>{booking.category}</p>
                      <p className="ticket-code">{code}</p>
                    </div>
                    <h2 className="ticket-class">{booking.title}</h2>
                    <p className="ticket-mentor">{booking.mentor}</p>
                    <dl className="ticket-facts">
                      <div className="fact">
                        <dt>Hari</dt>
                        <dd>{date.day}</dd>
                      </div>
                      <div className="fact">
                        <dt>Jam</dt>
                        <dd>{clock(booking.time)} WIB</dd>
                      </div>
                      <div className="fact">
                        <dt>Tempat</dt>
                        <dd>{booking.location}</dd>
                      </div>
                    </dl>
                    <div className="issued-foot">
                      <span className="issued-price">{rupiah(booking.price)}</span>
                      <span className="ticket-mentor">Dipesan {moment(booking.bookedAt)}</span>
                    </div>
                  </div>
                  <div className="ticket-stub">
                    <div>
                      <p className="seat-cap">Kursi</p>
                      <p className="seat-no">{booking.seat ?? '-'}</p>
                    </div>
                    <div className="ticket-stub-bottom">
                      <Barcode value={code} />
                      <span className="barcode-code">{code}</span>
                      <Stamp>Masuk</Stamp>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty">
          <h2>Belum ada tiket</h2>
          <p>Tiket muncul di sini begitu kamu memesan satu kursi di sebuah kelas.</p>
          <Link href="/" className="btn-quiet">
            Jelajah kelas
          </Link>
        </div>
      )}
    </section>
  );
}
