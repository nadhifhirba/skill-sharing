'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { clock, codeFor, dateParts, moment, rupiah } from '@/lib/format';
import { useSkillStore } from '@/lib/store';

export default function BookingsPage() {
  const bookings = useSkillStore((state) => state.bookings);
  const cancel = useSkillStore((state) => state.cancelBooking);
  const [asking, setAsking] = useState<string | null>(null);
  const [cancelled, setCancelled] = useState('');
  const total = useMemo(() => bookings.reduce((sum, booking) => sum + booking.price, 0), [bookings]);

  return (
    <section className="bookings">
      <div className="bookings-head">
        <h1>Tiket saya</h1>
        {bookings.length ? (
          <dl className="bookings-meta">
            <div>
              <dt>Kursi dipegang</dt>
              <dd className="fig">{bookings.length}</dd>
            </div>
            <div>
              <dt>Bayar di lokasi</dt>
              <dd className="fig">{rupiah(total)}</dd>
            </div>
          </dl>
        ) : null}
      </div>

      {cancelled ? (
        <p className="bookings-note" role="status">
          Kursi di {cancelled} dibatalkan dan dilepas untuk peserta lain.
        </p>
      ) : null}

      {bookings.length ? (
        <ul className="bands">
          {bookings.map((booking) => {
            const date = dateParts(booking.date);
            return (
              <li key={booking.id}>
                <article className="band band--wide">
                  <p className="band-date">
                    <time dateTime={booking.date}>
                      <span className="band-num fig">{date.num}</span>
                      <span className="band-mon">{date.mon}</span>
                    </time>
                  </p>
                  <div className="band-main">
                    <h2 className="band-title">
                      <Link href={`/workshop/${booking.workshopId}`} className="band-link">
                        {booking.title}
                      </Link>
                    </h2>
                    <p className="band-when">
                      {date.day}, <span className="fig">{clock(booking.time)}</span>&nbsp;WIB
                    </p>
                    <p className="band-who">
                      {booking.category}, {booking.mentor}, {booking.location}
                    </p>
                    <p className="band-code">
                      <span className="fig">{codeFor(booking.id)}</span>
                      {booking.holder ? `, atas nama ${booking.holder}` : ''}, disobek {moment(booking.bookedAt)}
                    </p>
                  </div>
                  <div className="stub" data-held="true">
                    <div className="stub-seat">
                      <span className="stub-cap">Kursi no.</span>
                      <span className="stub-no fig">{booking.seat ?? '-'}</span>
                    </div>
                    <div className="stub-info">
                      <span className="stub-price fig">{rupiah(booking.price)}</span>
                      <span className="stub-left">Bayar di lokasi</span>
                    </div>
                    {asking === booking.id ? (
                      <div className="stub-act">
                        <p className="stub-sure">Batalkan kursi {booking.seat ?? ''} di kelas ini?</p>
                        <div className="stub-buttons">
                          <button
                            type="button"
                            className="tear"
                            onClick={() => {
                              cancel(booking.id);
                              setAsking(null);
                              setCancelled(booking.title);
                            }}
                          >
                            Ya, batalkan
                          </button>
                          <button type="button" className="stub-undo" onClick={() => setAsking(null)}>
                            Tetap pegang
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="stub-act">
                        <button type="button" className="stub-undo" onClick={() => setAsking(booking.id)}>
                          Batalkan kursi
                        </button>
                      </div>
                    )}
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
