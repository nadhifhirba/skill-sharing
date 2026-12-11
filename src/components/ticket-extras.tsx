'use client';

import { useState, type FormEvent } from 'react';
import { downloadIcs, mapLink, placeOf } from '@/lib/calendar';
import { clock, codeFor, dateParts, rupiah } from '@/lib/format';
import { useSkillStore, type Booking } from '@/lib/store';

export function Where({ booking, minutes }: { booking: Booking; minutes: number }) {
  const map = mapLink(booking);
  const [saved, setSaved] = useState(false);
  return (
    <div className="where">
      <p className="where-place">
        <span className="where-cap">{booking.location === 'Online' ? 'Ruang' : 'Alamat'}</span>
        {placeOf(booking)}
      </p>
      <div className="where-acts">
        {map ? (
          <a className="where-link" href={map} target="_blank" rel="noopener noreferrer">
            Buka peta
          </a>
        ) : null}
        <button
          type="button"
          className="where-link"
          onClick={() => {
            downloadIcs(booking, minutes);
            setSaved(true);
          }}
        >
          Simpan ke kalender
        </button>
      </div>
      {saved ? (
        <p className="where-note" role="status">
          File kalender terunduh, dengan pengingat dua jam sebelum kelas.
        </p>
      ) : null}
    </div>
  );
}

function inviteText(guest: Booking) {
  const date = dateParts(guest.date);
  return [
    `Kursimu sudah kupegang: ${guest.title}.`,
    `${date.day}, ${date.long}, ${clock(guest.time)} ${guest.zone ?? 'WIB'}.`,
    `Tempat: ${placeOf(guest)}.`,
    `Kursi ${guest.seat ?? '-'}, tiket ${codeFor(guest.id)} atas nama ${guest.holder}.`,
    `Bayar ${rupiah(guest.price).replace(/ /g, ' ')} langsung ke mentor di lokasi. Datang 15 menit lebih awal ya.`,
  ].join('\n');
}

export function SendToGuest({ guest }: { guest: Booking }) {
  return (
    <a
      className="where-link"
      href={`https://wa.me/?text=${encodeURIComponent(inviteText(guest))}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      Kirim tiket ke {guest.holder?.split(' ')[0] || 'teman'}
    </a>
  );
}

export function BringFriend({ host, seatsLeft, nextSeat }: { host: Booking; seatsLeft: number; nextSeat: number }) {
  const enroll = useSkillStore((state) => state.enrollWorkshop);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [tried, setTried] = useState(false);
  const [error, setError] = useState('');
  const fieldId = `friend-${host.id}`;
  const nameErr = name.trim().length < 2 ? 'Tulis nama temanmu untuk dicetak di tiketnya.' : '';

  if (seatsLeft <= 0) {
    return <p className="friend-none">Kursi sudah habis, tidak bisa menambah teman.</p>;
  }

  if (!open) {
    return (
      <button type="button" className="friend-open" onClick={() => setOpen(true)}>
        Sobek satu lagi untuk teman
      </button>
    );
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTried(true);
    if (nameErr) return;
    const result = enroll(host.workshopId, name, host.id);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setOpen(false);
    setName('');
    setTried(false);
    setError('');
  };

  return (
    <form className="friend" onSubmit={submit} noValidate>
      <label className="stub-lbl" htmlFor={fieldId}>
        Nama teman di tiket
      </label>
      <input
        id={fieldId}
        className="input"
        value={name}
        autoComplete="off"
        autoFocus
        aria-invalid={tried && nameErr ? true : undefined}
        aria-describedby={tried && nameErr ? `${fieldId}-err` : undefined}
        onChange={(event) => setName(event.target.value)}
      />
      {tried && nameErr ? (
        <span className="err" id={`${fieldId}-err`}>
          {nameErr}
        </span>
      ) : null}
      <p className="stub-sure">
        Kursi {nextSeat}
        {host.seat !== undefined && nextSeat === host.seat + 1 ? ', tepat di sebelah kursimu' : ''}, {rupiah(host.price)}{' '}
        dibayar temanmu di lokasi.
      </p>
      <div className="stub-buttons">
        <button type="submit" className="tear">
          Sobek untuk teman
        </button>
        <button type="button" className="stub-undo" onClick={() => setOpen(false)}>
          Batal
        </button>
      </div>
      {error ? (
        <p className="stub-err" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
