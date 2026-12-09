'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { TearStub } from '@/components/ticket';
import { clock, codeFor, dateParts } from '@/lib/format';
import { useSkillStore, type Workshop } from '@/lib/store';

const sorts = [
  { value: 'date-asc', label: 'Terdekat' },
  { value: 'price-asc', label: 'Termurah' },
  { value: 'price-desc', label: 'Termahal' },
] as const;

type SortValue = (typeof sorts)[number]['value'];

function TicketCard({ workshop }: { workshop: Workshop }) {
  const date = dateParts(workshop.date);
  return (
    <article className="tk">
      <div className="tk-top">
        <div className="tk-meta">
          <span>{workshop.category}</span>
          <span className="fig">{codeFor(workshop.id)}</span>
        </div>
        <p className="tk-date">
          <time dateTime={workshop.date}>
            <span className="tk-num">{date.num}</span> {date.mon}
          </time>
        </p>
        <p className="tk-when">
          {date.day}, {clock(workshop.time)} WIB
        </p>
        <h2 className="tk-title">
          <Link href={`/workshop/${workshop.id}`} className="tk-link">
            {workshop.title}
          </Link>
        </h2>
        <p className="tk-who">
          {workshop.mentor}
          <br />
          {workshop.location}
        </p>
      </div>
      <TearStub workshop={workshop} />
    </article>
  );
}

export default function HomePage() {
  const workshops = useSkillStore((state) => state.workshops);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Semua');
  const [sort, setSort] = useState<SortValue>('date-asc');

  const cats = useMemo(() => ['Semua', ...new Set(workshops.map((w) => w.category))], [workshops]);

  const filtered = useMemo(() => {
    let list = [...workshops];
    if (cat !== 'Semua') list = list.filter((w) => w.category === cat);
    if (q.trim()) list = list.filter((w) => w.title.toLowerCase().includes(q.trim().toLowerCase()));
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
        <h1 className="rise">Tirai naik. Kursimu menunggu.</h1>
        <div className="hero-side rise">
          <p>
            {workshops.length} kelas sampai akhir Desember. Sobek satu stub, kursinya jadi milikmu.
          </p>
          <a className="btn" href="#jadwal">
            Pilih tiketmu
          </a>
        </div>
      </section>

      <section className="board" id="jadwal" aria-label="Jadwal kelas">
        <div className="controls">
          <label className="field" htmlFor="cari">
            <span className="lbl">Cari kelas</span>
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
          </label>
          <div className="field">
            <span className="lbl" id="urut">
              Urutkan
            </span>
            <div className="seg" role="group" aria-labelledby="urut">
              {sorts.map((item) => (
                <button
                  key={item.value}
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
          {cats.map((item) => (
            <button
              key={item}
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
          <ol className="rail">
            {filtered.map((workshop) => (
              <li key={workshop.id}>
                <TicketCard workshop={workshop} />
              </li>
            ))}
          </ol>
        ) : (
          <div className="empty">
            <h2>Tidak ada kursi yang cocok</h2>
            <p>Coba kata kunci lain, atau tampilkan semua kelas yang kursinya masih terbuka.</p>
            <button type="button" className="btn-quiet" onClick={reset}>
              Tampilkan semua kelas
            </button>
          </div>
        )}
      </section>
    </>
  );
}
