'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { BringFriend, SendToGuest, Where } from '@/components/ticket-extras';
import { clock, codeFor, dateParts, moment, rupiah, startsAt } from '@/lib/format';
import { useNow } from '@/lib/today';
import { useSkillStore, useStoreReady, type Booking } from '@/lib/store';
import { Mark } from '@/components/logo';

export default function BookingsPage() {
  const bookings = useSkillStore((state) => state.bookings);
  const workshops = useSkillStore((state) => state.workshops);
  const cancel = useSkillStore((state) => state.cancelBooking);
  const now = useNow();
  const ready = useStoreReady();
  const [asking, setAsking] = useState<string | null>(null);
  const [cancelled, setCancelled] = useState('');

  const total = useMemo(() => bookings.reduce((sum, booking) => sum + booking.price, 0), [bookings]);
  const hosts = useMemo(
    () =>
      bookings
        .filter((booking) => !booking.guestOf || !bookings.some((item) => item.id === booking.guestOf))
        .map((booking) => ({ booking, start: startsAt(booking.date, booking.time, booking.zone).getTime() }))
        .sort((a, b) => a.start - b.start),
    [bookings],
  );
  const upcoming = now ? hosts.filter((item) => item.start > now) : hosts;
  const past = now ? hosts.filter((item) => item.start <= now) : [];

  const confirm = (booking: Booking, label: string) => (
    <div className="stub-act">
      <p className="stub-sure">{label}</p>
      <div className="stub-buttons">
        <button type="button" className="tear" onClick={() => setAsking(null)}>
          Tidak jadi
        </button>
        <button
          type="button"
          className="stub-undo"
          onClick={() => {
            cancel(booking.id);
            setAsking(null);
            setCancelled(booking.guestOf ? `Kursi ${booking.seat} atas nama ${booking.holder}` : `Kursi di ${booking.title}`);
          }}
        >
          Ya, batalkan
        </button>
      </div>
    </div>
  );

  const ticket = (booking: Booking, isPast: boolean) => {
    const date = dateParts(booking.date);
    const workshop = workshops.find((item) => item.id === booking.workshopId);
    const minutes = booking.duration ?? workshop?.duration ?? 120;
    const guests = bookings.filter((item) => item.guestOf === booking.id).sort((a, b) => (a.seat ?? 0) - (b.seat ?? 0));
    const left = workshop ? workshop.maxParticipants - workshop.enrolled : 0;
    return (
      <li key={booking.id}>
        <article className="band band--wide band--held" data-past={isPast ? 'true' : undefined}>
          <p className="band-date">
            <time dateTime={booking.date}>
              <span className="band-num fig">{date.num}</span> <span className="band-mon">{date.mon}</span>
            </time>
          </p>
          <div className="band-main">
            <h2 className="band-title">
              <Link href={`/workshop/${booking.workshopId}`} className="band-link">
                {booking.title}
              </Link>
            </h2>
            <p className="band-when">
              {isPast ? 'Sudah lewat, ' : ''}
              {date.day}, <span className="fig">{clock(booking.time)}</span>&nbsp;{booking.zone ?? 'WIB'}
            </p>
            <p className="band-who">
              {booking.category}, {booking.mentor}
            </p>
            {isPast ? null : <Where booking={booking} minutes={minutes} />}
            <p className="band-code">
              <span className="fig">{codeFor(booking.id)}</span>
              {booking.holder ? `, atas nama ${booking.holder}` : ''}, disobek {moment(booking.bookedAt)}
            </p>
          </div>
          <div className="stub" data-held="true">
            <div className="stub-seat">
              <span className="stub-cap">{booking.location === 'Online' ? 'Tiket no.' : 'Kursi no.'}</span>
              <span className="stub-no fig">{booking.seat ?? '-'}</span>
            </div>
            <div className="stub-info">
              <span className="stub-price fig">{rupiah(booking.price)}</span>
              <span className="stub-left">Bayar di lokasi</span>
            </div>
            {isPast ? null : asking === booking.id ? (
              confirm(booking, `Batalkan kursi ${booking.seat ?? ''} di kelas ini? Kursinya dilepas untuk peserta lain.`)
            ) : (
              <div className="stub-act">
                <BringFriend host={booking} seatsLeft={left} nextSeat={(workshop?.enrolled ?? 0) + 1} />
                <button type="button" className="stub-undo" onClick={() => setAsking(booking.id)}>
                  Batalkan kursi
                </button>
              </div>
            )}
          </div>
        </article>
        {guests.length ? (
          <ul className="guests" aria-label={`Kursi teman di ${booking.title}`}>
            {guests.map((guest) => (
              <li key={guest.id} className="guest">
                <p className="guest-seat">
                  <span className="stub-cap">Kursi</span>
                  <span className="guest-no fig">{guest.seat ?? '-'}</span>
                </p>
                <div className="guest-main">
                  <p className="guest-name">
                    {guest.holder}
                    {guest.seat !== undefined && booking.seat !== undefined && Math.abs(guest.seat - booking.seat) === 1
                      ? ', di sebelah kursimu'
                      : ''}
                  </p>
                  <p className="band-code">
                    <span className="fig">{codeFor(guest.id)}</span>, {rupiah(guest.price)} bayar di lokasi
                  </p>
                </div>
                {isPast ? null : asking === guest.id ? (
                  confirm(guest, `Batalkan kursi ${guest.seat ?? ''} atas nama ${guest.holder}?`)
                ) : (
                  <div className="guest-acts">
                    <SendToGuest guest={guest} />
                    <button type="button" className="stub-undo" onClick={() => setAsking(guest.id)}>
                      Batalkan
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : null}
      </li>
    );
  };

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
          {cancelled} dibatalkan dan dilepas untuk peserta lain.
        </p>
      ) : null}

      {!ready ? (
        <div className="bands" aria-busy="true" />
      ) : bookings.length ? (
        <>
          {upcoming.length ? <ul className="bands">{upcoming.map((item) => ticket(item.booking, false))}</ul> : null}
          {past.length ? (
            <>
              <h2 className="bookings-sub">Sudah lewat</h2>
              <ul className="bands">{past.map((item) => ticket(item.booking, true))}</ul>
            </>
          ) : null}
        </>
      ) : (
        <div className="empty empty--ticket">
          <Mark className="empty-mark" />
          <h2>Belum ada tiket</h2>
          <p>Tempat pertamamu menunggu. Sobek satu stub di halaman kelas dan tiketnya muncul di sini.</p>
          <Link href="/" className="btn-quiet">
            Pilih kelas
          </Link>
        </div>
      )}
    </section>
  );
}
