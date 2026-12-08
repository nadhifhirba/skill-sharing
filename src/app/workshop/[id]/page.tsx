'use client';

import Link from 'next/link';
import { use, useMemo, useState } from 'react';
import { Barcode, Stamp } from '@/components/ticket';
import { clock, codeFor, dateParts, rupiah } from '@/lib/format';
import { useSkillStore } from '@/lib/store';

export default function WorkshopDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const workshop = useSkillStore((state) => state.workshops.find((item) => item.id === id));
  const enrollWorkshop = useSkillStore((state) => state.enrollWorkshop);
  const bookings = useSkillStore((state) => state.bookings);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const alreadyBooked = bookings.some((booking) => booking.workshopId === id);
  const remaining = useMemo(() => {
    if (!workshop) return 0;
    return workshop.maxParticipants - workshop.enrolled;
  }, [workshop]);

  if (!workshop) {
    return (
      <div className="empty">
        <h1>Tiket tidak ditemukan</h1>
        <p>Kelas ini mungkin sudah dihapus, atau tautannya salah ketik.</p>
        <Link href="/" className="btn-quiet">
          Kembali ke jadwal
        </Link>
      </div>
    );
  }

  const date = dateParts(workshop.date);
  const held = bookings.find((booking) => booking.workshopId === id);
  const seat = held?.seat ?? Math.min(workshop.enrolled + 1, workshop.maxParticipants);
  const code = codeFor(workshop.id);
  const stamp = alreadyBooked ? 'Masuk' : remaining > 0 ? 'Tersedia' : 'Penuh';

  const handleEnroll = () => {
    const result = enrollWorkshop(workshop.id);
    const booked = useSkillStore.getState().bookings.find((item) => item.workshopId === workshop.id);
    setFeedback({
      ok: result.success,
      message: result.success && booked ? `Kursi ${booked.seat} tercatat.` : result.message,
    });
  };

  const buttonLabel = alreadyBooked ? 'Sudah dipesan' : remaining <= 0 ? 'Kuota penuh' : 'Pesan kursi';

  return (
    <div className="detail">
      <Link href="/" className="back">
        Semua kelas
      </Link>

      <article className="ticket ticket--detail">
        <img
          className="ticket-photo"
          src={workshop.image}
          alt=""
          width={600}
          height={400}
          loading="eager"
        />
        <div className="ticket-body">
          <div className="ticket-top">
            <p>{workshop.category}</p>
            <p className="ticket-code">{code}</p>
          </div>
          <h1 className="ticket-class">{workshop.title}</h1>
          <p className="ticket-mentor">{workshop.mentor}</p>
          <dl className="ticket-facts">
            <div className="fact">
              <dt>Hari</dt>
              <dd>{date.long}</dd>
            </div>
            <div className="fact">
              <dt>Jam</dt>
              <dd>{clock(workshop.time)} WIB</dd>
            </div>
            <div className="fact">
              <dt>Tempat</dt>
              <dd>{workshop.location}</dd>
            </div>
            <div className="fact">
              <dt>Durasi</dt>
              <dd>{workshop.duration} menit</dd>
            </div>
          </dl>
        </div>
        <div className="ticket-stub">
          <div>
            <p className="seat-cap">Kursi</p>
            <p className="seat-no">{seat}</p>
          </div>
          <div className="ticket-stub-bottom">
            <Barcode value={code} />
            <span className="barcode-code">{code}</span>
            <Stamp>{stamp}</Stamp>
          </div>
        </div>
      </article>

      <div className="detail-body">
        <div className="detail-copy">
          <p className="detail-lede">{workshop.description}</p>
          <dl className="detail-dl">
            <div>
              <dt>Kategori</dt>
              <dd>{workshop.category}</dd>
            </div>
            <div>
              <dt>Kursi terisi</dt>
              <dd>
                {workshop.enrolled} dari {workshop.maxParticipants}
              </dd>
            </div>
          </dl>
          <ul className="tags">
            {workshop.tags.map((tag, i) => (
              <li key={i} className="tag">
                {tag}
              </li>
            ))}
          </ul>
        </div>

        <div className="detail-buy">
          <div className="price-line">
            <span className="price-figure">{rupiah(workshop.price)}</span>
            <span className="seats-left" data-tight={remaining <= 3}>
              {remaining > 0 ? `Sisa ${remaining} kursi` : 'Kuota penuh'}
            </span>
          </div>
          <button
            type="button"
            className="btn"
            onClick={handleEnroll}
            disabled={remaining <= 0 || alreadyBooked}
          >
            {buttonLabel}
          </button>
          <p className="buy-note">
            Tanpa pembayaran online. Kursi tercatat di perangkat ini dan tiketnya langsung terbit.
          </p>
          {feedback ? (
            <p className="notice" data-kind={feedback.ok ? 'ok' : 'error'} role="status">
              <strong>{feedback.message}</strong>
              {feedback.ok ? <Link href="/bookings">Buka tiket saya</Link> : null}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
