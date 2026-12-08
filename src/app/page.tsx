'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Barcode, Stamp } from '@/components/ticket';
import { clock, codeFor, dateParts, rupiah } from '@/lib/format';
import { useSkillStore, type Workshop } from '@/lib/store';

const sorts = [
  { value: 'date-asc', label: 'Terdekat' },
  { value: 'price-asc', label: 'Termurah' },
  { value: 'price-desc', label: 'Termahal' },
] as const;

type SortValue = (typeof sorts)[number]['value'];

function HeroTicket({ workshop }: { workshop: Workshop }) {
  const date = dateParts(workshop.date);
  const seat = Math.min(workshop.enrolled + 1, workshop.maxParticipants);
  const code = codeFor(workshop.id);

  return (
    <article className="ticket">
      <div className="ticket-body">
        <div className="ticket-top">
          <p>Tiket kelas</p>
          <p className="ticket-code">{code}</p>
        </div>
        <h2 className="ticket-class">{workshop.title}</h2>
        <p className="ticket-mentor">{workshop.mentor}</p>
        <dl className="ticket-facts">
          <div className="fact">
            <dt>Hari</dt>
            <dd>{date.day}</dd>
          </div>
          <div className="fact">
            <dt>Jam</dt>
            <dd>{clock(workshop.time)} WIB</dd>
          </div>
          <div className="fact">
            <dt>Kota</dt>
            <dd>{workshop.location}</dd>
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
          <Stamp>Tersedia</Stamp>
        </div>
      </div>
    </article>
  );
}

export default function HomePage() {
  const workshops = useSkillStore((state) => state.workshops);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Semua');
  const [sort, setSort] = useState<SortValue>('date-asc');

  const cats = useMemo(() => ['Semua', ...new Set(workshops.map((w) => w.category))], [workshops]);

  const next = useMemo(
    () => [...workshops].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0],
    [workshops],
  );

  const filtered = useMemo(() => {
    let list = [...workshops];
    if (cat !== 'Semua') list = list.filter((w) => w.category === cat);
    if (q.trim()) list = list.filter((w) => w.title.toLowerCase().includes(q.toLowerCase()));
    if (sort === 'date-asc') list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    return list;
  }, [workshops, cat, q, sort]);

  const reset = () => {
    setQ('');
    setCat('Semua');
  };

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1 className="rise">Tiket kelas, kursi bernomor.</h1>
          <p className="hero-sub rise">Pilih bengkel, pesan satu kursi, bawa tiketnya pulang.</p>
          <div className="hero-actions rise">
            <a className="btn" href="#jadwal">
              Lihat kelas minggu ini
            </a>
            <span className="hero-note">{workshops.length} kelas dibuka</span>
          </div>
        </div>
        {next ? (
          <div className="hero-ticket rise">
            <HeroTicket workshop={next} />
          </div>
        ) : null}
      </section>

      <section className="schedule" id="jadwal" aria-labelledby="jadwal-title">
        <div className="section-head">
          <h2 id="jadwal-title">Kelas terdekat</h2>
          <span className="section-count">
            {filtered.length} dari {workshops.length} kelas
          </span>
        </div>

        <div className="filters">
          <div className="field">
            <label className="lbl" htmlFor="cari">
              Cari kelas
            </label>
            <input
              id="cari"
              name="cari"
              type="search"
              autoComplete="off"
              className="input"
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Figma, rendang, kopi, batik"
            />
          </div>
          <div className="field">
            <span className="lbl" id="urut">
              Urutkan
            </span>
            <div className="seg" role="group" aria-labelledby="urut">
              {sorts.map((item, i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={sort === item.value}
                  onClick={() => setSort(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="chips" role="group" aria-label="Kategori">
          {cats.map((item, i) => (
            <button
              key={i}
              type="button"
              className="chip"
              aria-pressed={cat === item}
              onClick={() => setCat(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {filtered.length ? (
          <ol className="ledger">
            {filtered.map((workshop, i) => {
              const date = dateParts(workshop.date);
              const left = workshop.maxParticipants - workshop.enrolled;
              return (
                <li key={i}>
                  <Link href={`/workshop/${workshop.id}`} className="row">
                    <span className="when">
                      <time className="when-date" dateTime={workshop.date}>
                        {date.short}
                      </time>
                      <span className="when-day">{date.day}</span>
                      <span className="when-time">{clock(workshop.time)} WIB</span>
                    </span>
                    <span className="row-main">
                      <span className="row-title">{workshop.title}</span>
                      <span className="row-mentor">
                        {workshop.mentor}, {workshop.location}
                      </span>
                    </span>
                    <span className="row-stub">
                      <span className="row-price">{rupiah(workshop.price)}</span>
                      <span className="row-seats" data-tight={left <= 3}>
                        {left > 0 ? `Sisa ${left} kursi` : 'Kuota penuh'}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="empty">
            <h2>Tidak ada kelas yang cocok</h2>
            <p>Coba kata kunci lain, atau lihat semua kelas yang masih membuka kursi.</p>
            <button type="button" className="btn-quiet" onClick={reset}>
              Tampilkan semua kelas
            </button>
          </div>
        )}
      </section>
    </>
  );
}
