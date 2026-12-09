'use client';

import Link from 'next/link';
import { use } from 'react';
import { BuyBar, TearStub } from '@/components/ticket';
import { clock, codeFor, dateParts } from '@/lib/format';
import { useSkillStore } from '@/lib/store';

const steps = [
  'Sobek stub di samping. Satu kursi langsung jadi milikmu, nomornya mengikuti urutan sobekan.',
  'Bayar langsung ke mentor di lokasi, tunai atau transfer. Tidak ada tagihan online.',
  'Datang 15 menit lebih awal dan tunjukkan tiketmu dari menu Tiket saya.',
];

export default function WorkshopDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const workshop = useSkillStore((state) => state.workshops.find((item) => item.id === id));

  if (!workshop) {
    return (
      <div className="empty">
        <h1>Tiket tidak ditemukan</h1>
        <p>Kelas ini mungkin sudah ditutup, atau tautannya salah ketik.</p>
        <Link href="/" className="btn-quiet">
          Kembali ke jadwal
        </Link>
      </div>
    );
  }

  const date = dateParts(workshop.date);

  return (
    <div className="detail">
      <Link href="/" className="back">
        Semua kelas
      </Link>

      <article className="tk tk--wide">
        <div className="tk-top">
          <div className="tk-photo-wrap">
            <img className="tk-photo" src={workshop.image} alt="" width={1200} height={600} loading="eager" />
          </div>
          <div className="tk-meta">
            <span>{workshop.category}</span>
            <span className="fig">{codeFor(workshop.id)}</span>
          </div>
          <h1 className="tk-title">{workshop.title}</h1>
          <p className="tk-who">Dipandu {workshop.mentor}</p>
          <dl className="tk-facts">
            <div>
              <dt>Hari</dt>
              <dd>{date.long}</dd>
            </div>
            <div>
              <dt>Jam</dt>
              <dd>{clock(workshop.time)} WIB</dd>
            </div>
            <div>
              <dt>Tempat</dt>
              <dd>{workshop.location}</dd>
            </div>
            <div>
              <dt>Durasi</dt>
              <dd>{workshop.duration} menit</dd>
            </div>
          </dl>
        </div>
        <TearStub workshop={workshop} />
      </article>

      <div className="detail-body">
        <div className="detail-copy">
          <h2>Isi kelasnya</h2>
          <p className="detail-lede">{workshop.description}</p>
          <ul className="tags">
            {workshop.tags.map((tag) => (
              <li key={tag} className="tag">
                {tag}
              </li>
            ))}
          </ul>
        </div>
        <div className="detail-how">
          <h2>Cara kerjanya</h2>
          <ol className="steps">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="detail-fill">
            {workshop.enrolled} dari {workshop.maxParticipants} kursi sudah terjual.
          </p>
        </div>
      </div>
      <BuyBar workshop={workshop} />
    </div>
  );
}
