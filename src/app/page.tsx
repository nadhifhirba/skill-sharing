'use client';

import { useMemo, useState } from 'react';
import { Band } from '@/components/ticket';
import { startsAt } from '@/lib/format';
import { useNow } from '@/lib/today';
import { useSkillStore } from '@/lib/store';

const sorts = [
  { value: 'date-asc', label: 'Terdekat' },
  { value: 'price-asc', label: 'Termurah' },
  { value: 'price-desc', label: 'Termahal' },
] as const;

type SortValue = (typeof sorts)[number]['value'];

export default function HomePage() {
  const workshops = useSkillStore((state) => state.workshops);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Semua');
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

  const reset = () => {
    setQ('');
    setCat('Semua');
  };

  return (
    <section className="board" aria-label="Jadwal kelas">
      <p className="lede rise">
        Tirai naik. Pilih kelas, sobek stubnya, kursimu jadi milikmu.
      </p>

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
          <button key={item} type="button" className="chip" aria-pressed={cat === item} onClick={() => setCat(item)}>
            {item}
          </button>
        ))}
      </div>

      {filtered.length ? (
        <ol className="bands">
          {filtered.map((workshop) => (
            <li key={workshop.id}>
              <Band workshop={workshop} />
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
  );
}
