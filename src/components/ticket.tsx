'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { clock, dateParts, hours, rupiah, startsAt } from '@/lib/format';
import { useNow, useTodayWIB } from '@/lib/today';
import { BringFriend } from './ticket-extras';
import { useSkillStore, type Workshop } from '@/lib/store';

const TEAR_MS = 800;

type StubProps = {
  workshop: Workshop;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  friend?: boolean;
};

export function TearStub({ workshop, open: openProp, onOpenChange, friend }: StubProps) {
  const held = useSkillStore(
    (state) =>
      state.bookings.find((item) => item.workshopId === workshop.id && !item.guestOf) ??
      state.bookings.find((item) => item.workshopId === workshop.id),
  );
  const guests = useSkillStore((state) => (held ? state.bookings.filter((item) => item.guestOf === held.id).length : 0));
  const now = useNow();
  const today = useTodayWIB();
  const started = now > 0 && startsAt(workshop.date, workshop.time, workshop.zone).getTime() <= now;
  const finished = started && today !== '' && workshop.date < today;
  const [asking, setAsking] = useState(false);
  const enroll = useSkillStore((state) => state.enrollWorkshop);
  const cancel = useSkillStore((state) => state.cancelBooking);
  const [error, setError] = useState('');
  const [ghost, setGhost] = useState(false);
  const [localOpen, setLocalOpen] = useState(false);
  const [holder, setHolder] = useState('');
  const [holderTried, setHolderTried] = useState(false);
  const [undone, setUndone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const open = openProp ?? localOpen;
  const setOpen = onOpenChange ?? setLocalOpen;
  const fieldId = `holder-${workshop.id}`;
  const waiting = useSkillStore((state) => (state.waitlist ?? []).includes(workshop.id));
  const toggleWait = useSkillStore((state) => state.toggleWait);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  useEffect(() => {
    if (!open) return;
    rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    nameRef.current?.focus({ preventScroll: true });
  }, [open]);

  const left = workshop.maxParticipants - workshop.enrolled;
  const full = !held && left <= 0;
  const online = workshop.location === 'Online';
  const unit = online ? 'tiket' : 'kursi';
  const closed = !held && started;
  const seat = held?.seat ?? Math.min(workshop.enrolled + 1, workshop.maxParticipants);
  const showSeat = Boolean(held) || (!full && !closed);
  const lastSeats = !held && !closed && left > 0 && left <= 2;
  const holderErr = holder.trim().length < 2 ? 'Tulis nama yang dicetak di tiket.' : '';

  const start = () => {
    setError('');
    setUndone(false);
    setOpen(true);
  };

  const stop = () => {
    setOpen(false);
    setHolderTried(false);
  };

  const tear = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHolderTried(true);
    if (holderErr) {
      nameRef.current?.focus();
      return;
    }
    const result = enroll(workshop.id, holder);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setError('');
    setOpen(false);
    setHolderTried(false);
    setGhost(true);
    timer.current = setTimeout(() => setGhost(false), TEAR_MS);
  };

  const undo = () => {
    if (!held) return;
    cancel(held.id);
    setAsking(false);
    setUndone(true);
  };

  const status = held
    ? guests
      ? `Kursi ${seat} milikmu, ${guests} teman ikut`
      : `Kursi ${seat} milikmu`
    : closed
      ? finished
        ? 'Sudah selesai'
        : 'Kelas sudah dimulai'
      : undone
      ? 'Pesanan dibatalkan'
      : left > 0
        ? `Sisa ${left} dari ${workshop.maxParticipants} ${unit}`
        : `Terjual ${workshop.enrolled} dari ${workshop.maxParticipants}`;

  return (
    <div
      ref={rootRef}
      className="stub"
      data-held={held ? 'true' : undefined}
      data-full={full || closed ? 'true' : undefined}
      data-open={open && !held ? 'true' : undefined}
      data-noseat={showSeat ? undefined : 'true'}
      data-last={lastSeats ? 'true' : undefined}
      data-torn={ghost ? 'true' : undefined}
    >
      {showSeat ? (
        <div className="stub-seat">
          <span className="stub-cap">{workshop.location === 'Online' ? 'Tiket no.' : 'Kursi no.'}</span>
          <span className="stub-no fig">{seat}</span>
        </div>
      ) : null}
      <div className="stub-info">
        <span className="stub-price fig">{rupiah(workshop.price)}</span>
        <span className="stub-left" data-tight={!held && left > 0 && left <= 3} role="status">
          {lastSeats && left === 1 ? <span className="stub-flag">{online ? 'Tiket terakhir' : 'Kursi terakhir'}</span> : null}
          {status}
        </span>
      </div>
      {held && asking ? (
        <div className="stub-act">
          <p className="stub-sure">Batalkan kursi {seat}? Kursinya dilepas untuk peserta lain.</p>
          <div className="stub-buttons">
            <button type="button" className="tear" onClick={() => setAsking(false)}>
              Tidak jadi
            </button>
            <button type="button" className="stub-undo" onClick={undo}>
              Ya, batalkan
            </button>
          </div>
        </div>
      ) : held ? (
        <div className="stub-act">
          <p className="stub-holder">Atas nama {held.holder || 'kamu'}</p>
          <Link href="/bookings" className="tear tear--done">
            Buka tiket saya
          </Link>
          {friend && !started ? (
            <BringFriend host={held} seatsLeft={left} nextSeat={workshop.enrolled + 1} />
          ) : null}
          <button type="button" className="stub-undo" onClick={() => setAsking(true)}>
            Batalkan
          </button>
        </div>
      ) : open && !closed ? (
        <form className="stub-act stub-confirm" onSubmit={tear} noValidate>
          <label className="stub-lbl" htmlFor={fieldId}>
            Nama di tiket
          </label>
          <input
            ref={nameRef}
            id={fieldId}
            className="input"
            value={holder}
            autoComplete="name"
            aria-invalid={holderTried && holderErr ? true : undefined}
            aria-describedby={holderTried && holderErr ? `${fieldId}-err` : undefined}
            onChange={(event) => setHolder(event.target.value)}
          />
          {holderTried && holderErr ? (
            <span className="err" id={`${fieldId}-err`}>
              {holderErr}
            </span>
          ) : null}
          <p className="stub-sure">
            {online ? 'Tiket' : 'Kursi'} {seat}, {rupiah(workshop.price)}{online ? '. Link Zoom dikirim H-1.' : ' dibayar di lokasi.'}
          </p>
          <div className="stub-buttons">
            <button type="submit" className="tear">
              Sobek sekarang
            </button>
            <button type="button" className="stub-undo" onClick={stop}>
              Batal
            </button>
          </div>
        </form>
      ) : (
        <>
          {finished ? null : (
            <button
              type="button"
              className="tear"
              onClick={start}
              disabled={full || closed}
              aria-label={full || closed ? undefined : `Pesan ${unit} ${seat}, ${workshop.title}`}
              aria-describedby={full || closed ? `why-${workshop.id}` : undefined}
            >
              {closed ? (
                'Pemesanan ditutup'
              ) : full ? (
                online ? 'Tiket habis' : 'Kursi habis'
              ) : (
                'Pesan'
              )}
            </button>
          )}
          {full || closed ? (
            <p className="stub-why" id={`why-${workshop.id}`}>
              {finished
                ? 'Kelas ini sudah lewat.'
                : closed
                  ? 'Kelas ini sudah mulai, stubnya tidak bisa disobek lagi.'
                  : 'Semua kursi sudah disobek peserta lain.'}
            </p>
          ) : null}
          {full && !closed && !finished ? (
            <div className="stub-wait">
              <button
                type="button"
                className="stub-undo"
                aria-pressed={waiting}
                onClick={() => toggleWait(workshop.id)}
              >
                {waiting ? 'Batal minta dikabari' : 'Kabari kalau ada kursi'}
              </button>
              <p className="stub-wait-note" role="status">
                {waiting ? 'Tercatat di daftar tunggu kelas ini.' : ''}
              </p>
            </div>
          ) : null}
        </>
      )}
      {error ? (
        <p className="stub-err" role="alert">
          {error}
        </p>
      ) : null}
      {ghost ? (
        <div className="stub-ghost" aria-hidden="true">
          <span className="stub-cap">{workshop.location === 'Online' ? 'Tiket no.' : 'Kursi no.'}</span>
          <span className="stub-no fig">{seat}</span>
        </div>
      ) : null}
    </div>
  );
}

export function Band({ workshop }: { workshop: Workshop }) {
  const date = dateParts(workshop.date);
  const now = useNow();
  const started = now > 0 && startsAt(workshop.date, workshop.time, workshop.zone).getTime() <= now;
  const full = workshop.enrolled >= workshop.maxParticipants || started;
  const left = workshop.maxParticipants - workshop.enrolled;
  const held = useSkillStore((state) => state.bookings.some((item) => item.workshopId === workshop.id));
  const last = !full && !held && left > 0 && left <= 2;
  return (
    <article className="band" data-full={full ? 'true' : undefined} data-last={last ? 'true' : undefined}>
      <p className="band-date">
        <time dateTime={workshop.date}>
          <span className="band-num fig">{date.num}</span> <span className="band-mon">{date.mon}</span>
        </time>
      </p>
      <div className="band-main">
        <h2 className="band-title">
          <Link href={`/workshop/${workshop.id}`} className="band-link">
            {workshop.title}
          </Link>
        </h2>
        <p className="band-when">
          {date.day}, <span className="fig">{clock(workshop.time)}</span>&nbsp;{workshop.zone ?? 'WIB'}, {hours(workshop.duration)}
        </p>
        <p className="band-who">
          {workshop.category}, {workshop.mentor}, {workshop.location}
        </p>
        {workshop.location === 'Online' ? <p className="band-join">Link Zoom dikirim H-1.</p> : null}
        <p className="band-desc">{workshop.description}</p>
      </div>
      <TearStub workshop={workshop} />
    </article>
  );
}

export function BuyBar({ workshop, hidden, onOpen }: { workshop: Workshop; hidden?: boolean; onOpen: () => void }) {
  const held = useSkillStore((state) => state.bookings.some((item) => item.workshopId === workshop.id));
  const now = useNow();
  const started = now > 0 && startsAt(workshop.date, workshop.time, workshop.zone).getTime() <= now;
  if (hidden || held || started || workshop.enrolled >= workshop.maxParticipants) return null;
  return (
    <div className="buybar">
      <span className="buybar-price fig">{rupiah(workshop.price)}</span>
      <button type="button" className="tear" onClick={onOpen}>
        Pesan
      </button>
    </div>
  );
}
