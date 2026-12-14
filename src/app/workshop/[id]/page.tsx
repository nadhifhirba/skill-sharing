'use client';

import Link from 'next/link';
import { use, useEffect, useRef, useState } from 'react';
import { BuyBar, TearStub } from '@/components/ticket';
import { clock, codeFor, dateParts } from '@/lib/format';
import { mapLink, placeOf } from '@/lib/calendar';
import { useSkillStore, useStoreReady } from '@/lib/store';
import { Mark } from '@/components/logo';

const steps = [
  'Sobek stub tiket ini, tulis nama di tiket, lalu pilih Sobek sekarang. Nomor kursi mengikuti urutan sobekan, dan kamu bisa membatalkannya dari stub atau Tiket saya.',
  'Bayar langsung ke mentor di lokasi, tunai atau transfer. Tidak ada tagihan online.',
  'Datang 15 menit lebih awal dan tunjukkan tiketmu dari menu Tiket saya.',
];

export default function WorkshopDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const workshop = useSkillStore((state) => state.workshops.find((item) => item.id === id));
  const ready = useStoreReady();
  const [confirming, setConfirming] = useState(false);
  const [inlineSeen, setInlineSeen] = useState(true);
  const bandRef = useRef<HTMLElement>(null);
  const hasWorkshop = Boolean(workshop);
  const held = useSkillStore((state) => state.bookings.find((item) => item.workshopId === id && !item.guestOf));

  useEffect(() => {
    const node = bandRef.current?.querySelector('.stub');
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInlineSeen(entry.isIntersecting), {
      rootMargin: '0px 0px -72px 0px',
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasWorkshop, ready]);

  if (!workshop && !ready) return <div className="detail" aria-busy="true" />;

  if (!workshop) {
    return (
      <div className="empty">
          <Mark className="empty-mark" />
        <h1>Tiket tidak ditemukan</h1>
        <p>Kelas ini mungkin sudah ditutup, atau tautannya salah ketik.</p>
        <Link href="/" className="btn-quiet">
          Kembali ke semua kelas
        </Link>
      </div>
    );
  }

  const date = dateParts(workshop.date);
  const map = mapLink(workshop);

  return (
    <div className="detail">
      <Link href="/" className="back">
        Semua kelas
      </Link>

      <h1 className="detail-title">{workshop.title}</h1>

      <article ref={bandRef} className="band band--wide" data-full={workshop.enrolled >= workshop.maxParticipants ? 'true' : undefined}>
        <p className="band-date">
          <time dateTime={workshop.date}>
            <span className="band-num fig">{date.num}</span>
            <span className="band-mon">{date.mon}</span>
          </time>
        </p>
        <div className="band-main">
          <p className="band-code">
            {workshop.category}
            {held ? (
              <>
                , tiket <span className="fig">{codeFor(held.id)}</span>
              </>
            ) : null}
          </p>
          <dl className="facts">
            <div>
              <dt>Hari</dt>
              <dd>
                {date.day}, <span className="fig">{clock(workshop.time)}</span>&nbsp;{workshop.zone ?? 'WIB'}
              </dd>
            </div>
            <div>
              <dt>Mentor</dt>
              <dd>{workshop.mentor}</dd>
            </div>
            <div>
              <dt>Lokasi</dt>
              <dd>
                {placeOf(workshop)}
                {map ? (
                  <a className="facts-link" href={map} target="_blank" rel="noopener noreferrer">
                    Buka peta
                  </a>
                ) : null}
              </dd>
            </div>
            <div>
              <dt>Durasi</dt>
              <dd>
                <span className="fig">{workshop.duration}</span>&nbsp;menit
              </dd>
            </div>
          </dl>
        </div>
        <TearStub workshop={workshop} open={confirming} onOpenChange={setConfirming} friend />
      </article>

      <div className="detail-body">
        <div className="detail-copy">
          <h2>Isi kelasnya</h2>
          <p className="detail-lede">{workshop.description}</p>
          <ul className="tags">
            {workshop.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </div>
        <div className="detail-how">
          <h2>Cara kerjanya</h2>
          <ol className="steps">
            {steps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
          <p className="detail-fill">
            <span className="fig">{workshop.enrolled}</span> dari <span className="fig">{workshop.maxParticipants}</span>{' '}
            kursi sudah terjual.
          </p>
        </div>
      </div>
      <BuyBar workshop={workshop} hidden={confirming || inlineSeen} onOpen={() => setConfirming(true)} />
    </div>
  );
}
