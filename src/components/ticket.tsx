'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { clock, dateParts, rupiah } from '@/lib/format';
import { useSkillStore, type Workshop } from '@/lib/store';

const TEAR_MS = 800;

type StubProps = {
  workshop: Workshop;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function TearStub({ workshop, open: openProp, onOpenChange }: StubProps) {
  const held = useSkillStore((state) => state.bookings.find((item) => item.workshopId === workshop.id));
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
  const seat = held?.seat ?? Math.min(workshop.enrolled + 1, workshop.maxParticipants);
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
    setUndone(true);
  };

  const status = held
    ? `Kursi ${seat} milikmu`
    : undone
      ? 'Pesanan dibatalkan'
      : left > 0
        ? `Sisa ${left} kursi`
        : `Terjual ${workshop.enrolled} dari ${workshop.maxParticipants}`;

  return (
    <div
      ref={rootRef}
      className="stub"
      data-held={held ? 'true' : undefined}
      data-full={full ? 'true' : undefined}
      data-open={open && !held ? 'true' : undefined}
    >
      <div className="stub-seat">
        <span className="stub-cap">Kursi no.</span>
        <span className="stub-no fig">{full ? '-' : seat}</span>
      </div>
      <div className="stub-info">
        <span className="stub-price fig">{rupiah(workshop.price)}</span>
        <span className="stub-left" data-tight={!held && left > 0 && left <= 3} role="status">
          {status}
        </span>
      </div>
      {held ? (
        <div className="stub-act">
          <p className="stub-holder">Atas nama {held.holder || 'kamu'}</p>
          <Link href="/bookings" className="tear tear--done">
            Buka tiket saya
          </Link>
          <button type="button" className="stub-undo" onClick={undo}>
            Batalkan
          </button>
        </div>
      ) : open ? (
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
            Kursi {seat}, {rupiah(workshop.price)} dibayar di lokasi.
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
        <button type="button" className="tear" onClick={start} disabled={full}>
          {full ? 'Kursi habis' : 'Sobek untuk pesan'}
        </button>
      )}
      {error ? (
        <p className="stub-err" role="alert">
          {error}
        </p>
      ) : null}
      {ghost ? (
        <div className="stub-ghost" aria-hidden="true">
          <span className="stub-cap">Kursi no.</span>
          <span className="stub-no fig">{seat}</span>
        </div>
      ) : null}
    </div>
  );
}

export function Band({ workshop }: { workshop: Workshop }) {
  const date = dateParts(workshop.date);
  const full = workshop.enrolled >= workshop.maxParticipants;
  return (
    <article className="band" data-full={full ? 'true' : undefined}>
      <p className="band-date">
        <time dateTime={workshop.date}>
          <span className="band-num fig">{date.num}</span>
          <span className="band-mon">{date.mon}</span>
        </time>
      </p>
      <div className="band-main">
        <h2 className="band-title">
          <Link href={`/workshop/${workshop.id}`} className="band-link">
            {workshop.title}
          </Link>
        </h2>
        <p className="band-when">
          {date.day}, <span className="fig">{clock(workshop.time)}</span>&nbsp;WIB
        </p>
        <p className="band-who">
          {workshop.category}, {workshop.mentor}, {workshop.location}
        </p>
      </div>
      <TearStub workshop={workshop} />
    </article>
  );
}

export function BuyBar({ workshop, hidden, onOpen }: { workshop: Workshop; hidden?: boolean; onOpen: () => void }) {
  const held = useSkillStore((state) => state.bookings.some((item) => item.workshopId === workshop.id));
  if (hidden || held || workshop.enrolled >= workshop.maxParticipants) return null;
  return (
    <div className="buybar">
      <span className="buybar-price fig">{rupiah(workshop.price)}</span>
      <button type="button" className="tear" onClick={onOpen}>
        Sobek untuk pesan
      </button>
    </div>
  );
}
