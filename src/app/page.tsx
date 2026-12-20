'use client';

import { useMemo, useState } from 'react';
import { Band } from '@/components/ticket';
import { startsAt } from '@/lib/format';
import { useNow } from '@/lib/today';
import { useSkillStore } from '@/lib/store';
import { Mark } from '@/components/logo';

const sorts = [
  { value: 'date-asc', label: 'Terdekat' },
  { value: 'price-asc', label: 'Termurah' },
  { value: 'price-desc', label: 'Termahal' },
] as const;

type SortValue = (typeof sorts)[number]['value'];

function listJoin(items: string[]) {
  if (items.length < 2) return items.join('');
  return `${items.slice(0, -1).join(', ')}${items.length > 2 ? ',' : ''} dan ${items[items.length - 1]}`;
}

export default function HomePage() {
  const workshops = useSkillStore((state) => state.workshops);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Semua');
  const [showQuiet, setShowQuiet] = useState(false);
  const [sort, setSort] = useState<SortValue>('date-asc');
  const now = useNow();

  const cats = useMemo(() => ['Semua', ...new Set(workshops.map((w) => w.category))], [workshops]);

  const filtered = useMemo(() => {
    let list = [...workshops];
    if (cat !== 'Semua') list = list.filter((w) => w.category === cat);
    if (q.trim()) list = list.filter((w) => w.title.toLowerCase().includes(q.trim().toLowerCase()));
    const start = (w: (typeof list)[number]) => startsAt(w.date, w.time, w.zone).getTime();
    if (sort === 'date-asc') list.sort((a, b) => start(a) - start(b));
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price || start(a) - start(b));
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price || start(a) - start(b));
    if (now) list.sort((a, b) => Number(start(a) <= now) - Number(start(b) <= now));
    return list;
  }, [workshops, cat, q, sort, now]);

  const isPast = (w: (typeof filtered)[number]) => now > 0 && startsAt(w.date, w.time, w.zone).getTime() <= now;
  const upcoming = filtered.filter((w) => !isPast(w));
  const past = filtered.filter(isPast).reverse();
  const allUpcoming = workshops.filter((w) => !isPast(w));
  const seatsLeft = allUpcoming.reduce((sum, w) => sum + Math.max(0, w.maxParticipants - w.enrolled), 0);
  const openCats = new Set(allUpcoming.map((w) => w.category));
  const quietCats = now > 0 ? cats.filter((item) => item !== 'Semua' && !openCats.has(item)) : [];

  const reset = () => {
    setQ('');
    setCat('Semua');
  };

  return (
    <section className="board" aria-label="Jadwal kelas">
      <div className="hero">
        <p className="lede rise">
          <span className="lede-line">Pesan kursi di</span>{' '}
          <span className="lede-line">kelas singkat yang</span>{' '}
          <span className="lede-line">diajar praktisi.</span>
        </p>
        <img
          className="hero-art"
          src="/ticket-960.webp"
          srcSet="/ticket-480.webp 480w, /ticket-960.webp 960w"
          sizes="(max-width: 820px) 120px, 26vw"
          width={960}
          height={623}
          alt=""
        />
        {allUpcoming.length ? (
          <p className="hero-tally">
            <span>
              <b>{allUpcoming.length}</b> kelas buka
            </span>
            <span>
              <b>{seatsLeft}</b> kursi tersisa
            </span>
          </p>
        ) : null}
      </div>

      <div className="controls">
        <label className="field" htmlFor="cari">
          <span className="lbl lbl--keep">Cari kelas</span>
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

      <div className="chips" role="group" aria-label="Kategori" data-folded={quietCats.length && !showQuiet ? 'true' : undefined}>
        {cats.map((item) => {
          const quiet = quietCats.includes(item) && cat !== item;
          return (
            <button
              key={item}
              type="button"
              className={quiet ? 'chip chip-quiet' : 'chip'}
              aria-pressed={cat === item}
              disabled={quiet}
              aria-describedby={quiet ? 'cats-quiet' : undefined}
              onClick={() => setCat(item)}
            >
              {item}
            </button>
          );
        })}
        {quietCats.length ? (
          <button
            type="button"
            className="chip chip-more"
            aria-expanded={showQuiet}
            aria-controls="cats-quiet"
            onClick={() => setShowQuiet((v) => !v)}
          >
            {showQuiet ? 'Sembunyikan yang kosong' : `+${quietCats.length} belum ada jadwal`}
          </button>
        ) : null}
      </div>
      {quietCats.length ? (
        <p className="chips-note" id="cats-quiet">
          Belum ada jadwal baru untuk {listJoin(quietCats)}. Kelasnya dibuka lagi begitu pengajar memasang tanggal.
        </p>
      ) : null}

      {filtered.length ? (
        <>
          {upcoming.length ? (
            <ol className="bands">
              {upcoming.map((workshop) => (
                <li key={workshop.id}>
                  <Band workshop={workshop} />
                </li>
              ))}
            </ol>
          ) : (
            <p className="bands-none">Belum ada kelas mendatang yang cocok. Kelas yang sudah lewat ada di bawah.</p>
          )}
          {past.length ? (
            <details className="past">
              <summary>
                Kelas lewat <span className="past-count fig">{past.length}</span>
              </summary>
              <ol className="bands">
                {past.map((workshop) => (
                  <li key={workshop.id}>
                    <Band workshop={workshop} />
                  </li>
                ))}
              </ol>
            </details>
          ) : null}
        </>
      ) : (
        <div className="empty">
          <Mark className="empty-mark" />
          <h2>Tidak ada kursi yang cocok</h2>
          <p>Coba kata kunci lain, atau tampilkan semua kelas yang kursinya masih terbuka.</p>
          <button type="button" className="btn-quiet" onClick={reset}>
            Tampilkan semua kelas
          </button>
        </div>
      )}
    </section>
  );
}
