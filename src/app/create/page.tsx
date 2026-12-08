'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useSkillStore } from '@/lib/store';

const categories = ['Desain', 'Fotografi', 'Kuliner', 'Seni', 'Komunikasi', 'Anak', 'Kopi', 'Keuangan'];

const initial = {
  title: '',
  mentor: '',
  category: 'Desain',
  description: '',
  price: '',
  duration: '',
  maxParticipants: '',
  date: '',
  time: '',
  location: '',
  image: '',
  tags: '',
};

export default function CreateWorkshopPage() {
  const router = useRouter();
  const createWorkshop = useSkillStore((state) => state.createWorkshop);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [form, setForm] = useState(initial);

  const parsedTags = useMemo(
    () =>
      form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    [form.tags],
  );

  const handleChange = (field: keyof typeof initial, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    if (!parsedTags.length) {
      setStatus({ ok: false, message: 'Tambahkan minimal satu tag supaya kelas mudah ditemukan.' });
      return;
    }

    const id = createWorkshop({
      title: form.title,
      mentor: form.mentor,
      category: form.category,
      description: form.description,
      price: Number(form.price),
      duration: Number(form.duration),
      maxParticipants: Number(form.maxParticipants),
      date: form.date,
      time: form.time,
      location: form.location,
      image:
        form.image ||
        'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
      tags: parsedTags,
    });

    setStatus({ ok: true, message: 'Kelas terbit. Membuka tiketnya sekarang.' });
    router.push(`/workshop/${id}`);
  };

  return (
    <section className="sheet">
      <div className="sheet-head">
        <h1>Buka kelas baru.</h1>
        <p>Isi tiketnya, kelas langsung tampil di jadwal.</p>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <fieldset className="form-set">
          <legend>Kelas</legend>
          <div className="form-fields">
            <label className="field span-2">
              <span className="lbl">Judul kelas</span>
              <input
                className="input"
                name="title"
                value={form.title}
                onChange={(event) => handleChange('title', event.target.value)}
                placeholder="Membuat konten reels yang menjual"
                autoComplete="off"
                required
              />
            </label>

            <label className="field">
              <span className="lbl">Nama mentor</span>
              <input
                className="input"
                name="mentor"
                value={form.mentor}
                onChange={(event) => handleChange('mentor', event.target.value)}
                placeholder="Nama kamu"
                autoComplete="name"
                required
              />
            </label>

            <label className="field">
              <span className="lbl">Kategori</span>
              <span className="select-wrap">
                <select
                  className="select"
                  name="category"
                  value={form.category}
                  onChange={(event) => handleChange('category', event.target.value)}
                >
                  {categories.map((category, i) => (
                    <option key={i} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.75" />
                </svg>
              </span>
            </label>

            <label className="field span-2">
              <span className="lbl">Deskripsi</span>
              <textarea
                className="textarea"
                name="description"
                value={form.description}
                onChange={(event) => handleChange('description', event.target.value)}
                placeholder="Apa yang peserta bawa pulang setelah kelas ini?"
                rows={4}
                required
              />
            </label>

            <label className="field span-2">
              <span className="lbl">Tag</span>
              <input
                className="input"
                name="tags"
                value={form.tags}
                onChange={(event) => handleChange('tags', event.target.value)}
                placeholder="Figma, riset pengguna, prototipe"
                autoComplete="off"
                required
              />
              <span className="help">
                Pisahkan dengan koma. Terbaca: {parsedTags.join(', ') || 'belum ada tag'}
              </span>
            </label>
          </div>
        </fieldset>

        <fieldset className="form-set">
          <legend>Jadwal dan kursi</legend>
          <div className="form-fields">
            <label className="field">
              <span className="lbl">Tanggal</span>
              <input
                className="input"
                type="date"
                name="date"
                value={form.date}
                onChange={(event) => handleChange('date', event.target.value)}
                required
              />
            </label>

            <label className="field">
              <span className="lbl">Jam mulai</span>
              <input
                className="input"
                type="time"
                name="time"
                value={form.time}
                onChange={(event) => handleChange('time', event.target.value)}
                required
              />
            </label>

            <label className="field">
              <span className="lbl">Durasi (menit)</span>
              <input
                className="input"
                type="number"
                inputMode="numeric"
                min="30"
                step="15"
                name="duration"
                value={form.duration}
                onChange={(event) => handleChange('duration', event.target.value)}
                placeholder="120"
                required
              />
            </label>

            <label className="field">
              <span className="lbl">Jumlah kursi</span>
              <input
                className="input"
                type="number"
                inputMode="numeric"
                min="1"
                name="maxParticipants"
                value={form.maxParticipants}
                onChange={(event) => handleChange('maxParticipants', event.target.value)}
                placeholder="16"
                required
              />
            </label>

            <label className="field span-2">
              <span className="lbl">Lokasi</span>
              <input
                className="input"
                name="location"
                value={form.location}
                onChange={(event) => handleChange('location', event.target.value)}
                placeholder="Jl. Kemang Raya 12, Jakarta Selatan"
                autoComplete="off"
                required
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="form-set">
          <legend>Harga dan gambar</legend>
          <div className="form-fields">
            <label className="field">
              <span className="lbl">Harga per kursi (Rp)</span>
              <input
                className="input"
                type="number"
                inputMode="numeric"
                min="0"
                step="5000"
                name="price"
                value={form.price}
                onChange={(event) => handleChange('price', event.target.value)}
                placeholder="250000"
                required
              />
            </label>

            <label className="field">
              <span className="lbl">URL gambar</span>
              <input
                className="input"
                type="url"
                name="image"
                value={form.image}
                onChange={(event) => handleChange('image', event.target.value)}
                placeholder="https://"
                autoComplete="off"
              />
            </label>
            <p className="help span-2">Kosongkan kalau belum ada foto, kami pakai gambar contoh.</p>
          </div>
        </fieldset>

        <div className="form-foot">
          <button type="submit" className="btn">
            Terbitkan kelas
          </button>
          <span className="help">Kursi dan kelas tersimpan di browser ini.</span>
        </div>
      </form>

      {status ? (
        <p className="status" data-kind={status.ok ? 'ok' : 'error'} role="status">
          {status.message}
        </p>
      ) : null}
    </section>
  );
}
