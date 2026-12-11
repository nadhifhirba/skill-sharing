'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { clock, dateParts, dayLabel, fromDMY, maskDMY, rupiah } from '@/lib/format';
import { useTodayWIB } from '@/lib/today';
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

type Form = typeof initial;
type Errors = Partial<Record<keyof Form, string>>;

const MAX_DATE = '2027-12-31';

function parseTags(raw: string) {
  return raw
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function wholeNumber(raw: string) {
  return /^-?\d+$/.test(raw.trim()) ? Number(raw) : Number.NaN;
}

function validate(form: Form, today: string): Errors {
  const errors: Errors = {};
  if (!form.title.trim()) errors.title = 'Judul kelas belum diisi.';
  else if (form.title.trim().length < 5) errors.title = 'Judul terlalu pendek, minimal 5 huruf.';
  if (!form.mentor.trim()) errors.mentor = 'Nama mentor belum diisi.';
  if (!form.description.trim()) errors.description = 'Deskripsi belum diisi.';
  else if (form.description.trim().length < 20) errors.description = 'Ceritakan sedikit lagi, minimal 20 huruf.';
  if (!parseTags(form.tags).length) errors.tags = 'Tambahkan minimal satu tag, pisahkan dengan koma.';

  const iso = fromDMY(form.date);
  if (!form.date.trim()) errors.date = 'Tanggal belum diisi.';
  else if (!iso) errors.date = 'Tulis tanggal sebagai hari/bulan/tahun, misalnya 24/12/2026.';
  else if (today && iso < today) errors.date = `Tanggal sudah lewat, hari ini ${dayLabel(today)}.`;
  else if (iso > MAX_DATE) errors.date = 'Terlalu jauh, maksimal 31/12/2027.';

  if (!form.time) errors.time = 'Jam mulai belum diisi.';

  const duration = wholeNumber(form.duration);
  if (!form.duration.trim()) errors.duration = 'Durasi belum diisi.';
  else if (Number.isNaN(duration)) errors.duration = 'Tulis angka bulat, misalnya 120.';
  else if (duration < 30) errors.duration = duration <= 0 ? 'Durasi harus lebih dari 0.' : 'Minimal 30 menit.';
  else if (duration > 480) errors.duration = 'Maksimal 480 menit (8 jam).';

  const seats = wholeNumber(form.maxParticipants);
  if (!form.maxParticipants.trim()) errors.maxParticipants = 'Jumlah kursi belum diisi.';
  else if (Number.isNaN(seats)) errors.maxParticipants = 'Tulis angka bulat, misalnya 16.';
  else if (seats < 1) errors.maxParticipants = 'Minimal 1 kursi.';
  else if (seats > 200) errors.maxParticipants = 'Maksimal 200 kursi.';

  if (!form.location.trim()) errors.location = 'Lokasi belum diisi.';

  const price = wholeNumber(form.price);
  if (!form.price.trim()) errors.price = 'Harga belum diisi. Tulis 0 kalau gratis.';
  else if (Number.isNaN(price)) errors.price = 'Tulis angka saja, tanpa titik atau Rp.';
  else if (price < 0) errors.price = 'Harga tidak boleh negatif.';
  else if (price > 5_000_000) errors.price = 'Terlalu mahal, maksimal Rp 5.000.000.';

  if (form.image.trim() && !/^https?:\/\/\S+\.\S+/.test(form.image.trim())) {
    errors.image = 'Alamat gambar harus diawali http:// atau https://.';
  }
  return errors;
}

function Preview({ form }: { form: Form }) {
  const iso = fromDMY(form.date);
  const date = iso ? dateParts(iso) : null;
  const price = wholeNumber(form.price);
  const seats = wholeNumber(form.maxParticipants);
  return (
    <div className="band band--preview" aria-hidden="true">
      <p className="band-date">
        <span className="band-num fig">{date ? date.num : '--'}</span>
        <span className="band-mon">{date ? date.mon : 'Bulan'}</span>
      </p>
      <div className="band-main">
        <p className="band-title">{form.title || 'Judul kelasmu'}</p>
        <p className="band-when">
          {date ? date.day : 'Hari'}, <span className="fig">{form.time ? clock(form.time) : 'jam'}</span>&nbsp;WIB
        </p>
        <p className="band-who">
          {form.category}, {form.mentor || 'Nama mentor'}, {form.location || 'lokasi kelas'}
        </p>
      </div>
      <div className="stub">
        <div className="stub-seat">
          <span className="stub-cap">Kursi no.</span>
          <span className="stub-no fig">1</span>
        </div>
        <div className="stub-info">
          <span className="stub-price fig">{price >= 0 ? rupiah(price) : 'Rp\u00a0–'}</span>
          <span className="stub-left">{seats > 0 ? `Sisa ${seats} kursi` : 'Sisa – kursi'}</span>
        </div>
      </div>
    </div>
  );
}

type FieldProps = {
  name: keyof Form;
  label: string;
  form: Form;
  errors: Errors;
  shown: Set<string>;
  onChange: (field: keyof Form, value: string) => void;
  onBlur: (field: keyof Form) => void;
  span?: boolean;
  help?: string;
  children?: never;
} & Pick<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'inputMode' | 'min' | 'max' | 'step' | 'placeholder' | 'autoComplete'>;

function Field({ name, label, form, errors, shown, onChange, onBlur, span, help, ...input }: FieldProps) {
  const error = shown.has(name) ? errors[name] : undefined;
  const describedBy = error ? `${name}-err` : help ? `${name}-help` : undefined;
  return (
    <div className={`field${span ? ' span-2' : ''}`}>
      <label className="lbl" htmlFor={name}>
        {label}
      </label>
      <input
        {...input}
        id={name}
        name={name}
        className="input"
        value={form[name]}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(name, event.target.value)}
        onBlur={() => onBlur(name)}
      />
      {error ? (
        <span className="err" id={`${name}-err`}>
          {error}
        </span>
      ) : help ? (
        <span className="help" id={`${name}-help`}>
          {help}
        </span>
      ) : null}
    </div>
  );
}

export default function CreateWorkshopPage() {
  const router = useRouter();
  const createWorkshop = useSkillStore((state) => state.createWorkshop);
  const [form, setForm] = useState(initial);
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const [tried, setTried] = useState(false);

  const today = useTodayWIB();
  const errors = useMemo(() => validate(form, today), [form, today]);
  const failing = Object.keys(errors) as (keyof Form)[];
  const parsedTags = useMemo(() => parseTags(form.tags), [form.tags]);
  const shown = tried ? new Set<string>(Object.keys(initial)) : touched;

  const handleChange = (field: keyof Form, value: string) => {
    setForm((current) => ({ ...current, [field]: field === 'date' ? maskDMY(value) : value }));
  };
  const handleBlur = (field: keyof Form) => {
    setTouched((current) => new Set(current).add(field));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTried(true);
    if (failing.length) return;

    const id = createWorkshop({
      title: form.title.trim(),
      mentor: form.mentor.trim(),
      category: form.category,
      description: form.description.trim(),
      price: Number(form.price),
      duration: Number(form.duration),
      maxParticipants: Number(form.maxParticipants),
      date: fromDMY(form.date) ?? '',
      time: form.time,
      location: form.location.trim(),
      image:
        form.image.trim() ||
        'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
      tags: parsedTags,
    });
    router.push(`/workshop/${id}`);
  };

  const common = { form, errors, shown, onChange: handleChange, onBlur: handleBlur };
  const reason = failing.length
    ? `Belum bisa terbit: ${errors[failing[0]]}${failing.length > 1 ? ` (dan ${failing.length - 1} isian lain)` : ''}`
    : 'Semua isian sudah benar. Kelas langsung dijual.';

  return (
    <section className="sheet">
      <div className="sheet-head">
        <h1>Buka kelasmu.</h1>
        <p>Isi blanko ini. Tiketnya tercetak di pratinjau dan langsung dijual.</p>
      </div>

      <div className="sheet-grid">
        <form className="form" onSubmit={handleSubmit} noValidate>
          <fieldset className="form-set">
            <legend>Kelas</legend>
            <div className="form-fields">
              <Field {...common} name="title" label="Judul kelas" span placeholder="Membuat konten reels yang menjual" autoComplete="off" />
              <Field {...common} name="mentor" label="Nama mentor" placeholder="Nama kamu" autoComplete="name" />
              <div className="field">
                <label className="lbl" htmlFor="category">
                  Kategori
                </label>
                <select
                  id="category"
                  className="select"
                  name="category"
                  value={form.category}
                  onChange={(event) => handleChange('category', event.target.value)}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field span-2">
                <label className="lbl" htmlFor="description">
                  Deskripsi
                </label>
                <textarea
                  id="description"
                  className="textarea"
                  name="description"
                  value={form.description}
                  onChange={(event) => handleChange('description', event.target.value)}
                  onBlur={() => handleBlur('description')}
                  aria-invalid={shown.has('description') && errors.description ? true : undefined}
                  aria-describedby={errors.description && shown.has('description') ? 'description-err' : undefined}
                  placeholder="Apa yang peserta bawa pulang setelah kelas ini?"
                  rows={4}
                />
                {shown.has('description') && errors.description ? (
                  <span className="err" id="description-err">
                    {errors.description}
                  </span>
                ) : null}
              </div>

              <Field
                {...common}
                name="tags"
                label="Tag"
                span
                placeholder="Figma, riset pengguna, prototipe"
                autoComplete="off"
                help={`Pisahkan dengan koma. Terbaca: ${parsedTags.join(', ') || 'belum ada tag'}`}
              />
            </div>
          </fieldset>

          <fieldset className="form-set">
            <legend>Jadwal dan kursi</legend>
            <div className="form-fields">
              <Field
                {...common}
                name="date"
                label="Tanggal"
                inputMode="numeric"
                placeholder="24/12/2026"
                autoComplete="off"
                help="Format hari/bulan/tahun (dd/mm/yyyy)."
              />
              <Field {...common} name="time" label="Jam mulai" type="time" />
              <Field {...common} name="duration" label="Durasi (menit)" inputMode="numeric" placeholder="120" />
              <Field {...common} name="maxParticipants" label="Jumlah kursi" inputMode="numeric" placeholder="16" />
              <Field {...common} name="location" label="Lokasi" span placeholder="Jl. Kemang Raya 12, Jakarta Selatan" autoComplete="off" />
            </div>
          </fieldset>

          <fieldset className="form-set">
            <legend>Harga dan gambar</legend>
            <div className="form-fields">
              <Field {...common} name="price" label="Harga per kursi (Rp)" inputMode="numeric" placeholder="245000" />
              <Field
                {...common}
                name="image"
                label="Alamat gambar"
                type="url"
                placeholder="https://"
                autoComplete="off"
                help="Boleh kosong, kami pasang gambar contoh."
              />
            </div>
          </fieldset>

          <div className="form-foot">
            <button type="submit" className="btn" disabled={failing.length > 0}>
              Terbitkan kelas
            </button>
            <p className="status" data-kind={failing.length ? 'error' : 'ok'} role="status">
              {reason}
            </p>
          </div>
        </form>

        <aside className="sheet-preview">
          <Preview form={form} />
        </aside>
      </div>
    </section>
  );
}
