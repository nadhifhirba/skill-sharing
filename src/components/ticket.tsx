'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { clock, dateParts, rupiah } from '@/lib/format';
import { useSkillStore, type Workshop } from '@/lib/store';

const TEAR_MS = 800;

export function TearStub({ workshop }: { workshop: Workshop }) {
  const held = useSkillStore((state) => state.bookings.find((item) => item.workshopId === workshop.id));
  const enroll = useSkillStore((state) => state.enrollWorkshop);
  const [error, setError] = useState('');
  const [ghost, setGhost] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const left = workshop.maxParticipants - workshop.enrolled;
  const full = !held && left <= 0;
  const seat = held?.seat ?? Math.min(workshop.enrolled + 1, workshop.maxParticipants);

  const tear = () => {
    const result = enroll(workshop.id);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setError('');
    setGhost(true);
    timer.current = setTimeout(() => setGhost(false), TEAR_MS);
  };

  const status = held
    ? `Kursi ${seat} milikmu`
    : left > 0
      ? `Sisa ${left} kursi`
      : `Terjual ${workshop.enrolled} dari ${workshop.maxParticipants}`;

  return (
    <div className="stub" data-held={held ? 'true' : undefined} data-full={full ? 'true' : undefined}>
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
        <Link href="/bookings" className="tear tear--done">
          Buka tiket saya
        </Link>
      ) : (
        <button type="button" className="tear" onClick={tear} disabled={full}>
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

export function BuyBar({ workshop }: { workshop: Workshop }) {
  const held = useSkillStore((state) => state.bookings.some((item) => item.workshopId === workshop.id));
  const enroll = useSkillStore((state) => state.enrollWorkshop);
  if (held || workshop.enrolled >= workshop.maxParticipants) return null;
  return (
    <div className="buybar">
      <span className="buybar-price fig">{rupiah(workshop.price)}</span>
      <button type="button" className="tear" onClick={() => enroll(workshop.id)}>
        Sobek untuk pesan
      </button>
    </div>
  );
}
