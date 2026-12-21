'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { clock, dateParts, dayLabel, daysInMonth, groupDigits, maskHM, monthName, rupiah, startsAt, toHM, zones, type Zone } from '@/lib/format';
import { useNow } from '@/lib/today';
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
  zone: 'WIB',
  location: '',
  image: '',
  tags: '',
};

type Form = typeof initial;
type Errors = Partial<Record<keyof Form, string>>;

const MAX_DATE = '2027-12-31';
const MIN_PRICE = 10_000;

const isoDate = (raw: string) => {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw.trim());
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  const month = Number(mm);
  const day = Number(dd);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(month, Number(yyyy))) return null;
  return `${yyyy}-${mm}-${dd}`;
};

const maskDate = (raw: string) => {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length > 4) return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  if (digits.length > 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
};

const dateRead = (iso: string) => {
  const [yyyy, mm, dd] = iso.split('-');
  return `${dateParts(iso).day}, ${Number(dd)} ${monthName(Number(mm))} ${yyyy}`;
};

function parseTags(raw: string) {
  return raw
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function wholeNumber(raw: string) {
  return /^-?\d+$/.test(raw.trim()) ? Number(raw) : Number.NaN;
}

function priceNumber(raw: string) {
  const clean = raw.trim().replace(/^rp\s*/i, '');
  const negative = clean.startsWith('-');
  const body = clean.replace(/^-\s*/, '');
  if (negative && !body) return -1;
  if (!/^\d{1,3}(\.\d{3})*$|^\d+$/.test(body)) return Number.NaN;
  const value = Number(body.replace(/\./g, ''));
  return negative ? -value : value;
}

function validate(form: Form, today: string, now: number): Errors {
  const errors: Errors = {};
  if (!form.title.trim()) errors.title = 'Judul kelas belum diisi.';
  else if (form.title.trim().length < 5) errors.title = 'Judul terlalu pendek, minimal 5 huruf.';
  if (!form.mentor.trim()) errors.mentor = 'Nama mentor belum diisi.';
  if (!form.description.trim()) errors.description = 'Deskripsi belum diisi.';
  else if (form.description.trim().length < 20) errors.description = 'Ceritakan sedikit lagi, minimal 20 huruf.';
  if (!parseTags(form.tags).length) errors.tags = 'Tambahkan minimal satu tag, pisahkan dengan koma.';

  const iso = isoDate(form.date);
  if (!form.date.trim()) errors.date = 'Tanggal belum diisi.';
  else if (!iso) errors.date = 'Tulis tanggal sebagai tanggal/bulan/tahun, misalnya 20/12/2026.';
  else if (today && iso < today) errors.date = `Tanggal sudah lewat, hari ini ${dayLabel(today)}.`;
  else if (iso > MAX_DATE) errors.date = 'Terlalu jauh, maksimal 31/12/2027.';

  const hm = toHM(form.time);
  if (!form.time.trim()) errors.time = 'Jam mulai belum diisi.';
  else if (!hm) errors.time = 'Tulis jam sebagai jam.menit 24 jam, misalnya 13.30.';
  else if (iso && now && startsAt(iso, hm, form.zone as Zone).getTime() <= now) errors.time = 'Jam itu sudah lewat hari ini.';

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

  const price = priceNumber(form.price);
  if (!form.price.trim()) errors.price = 'Harga belum diisi. Tulis 0 kalau gratis.';
  else if (Number.isNaN(price)) errors.price = 'Tulis angka saja, misalnya 245.000.';
  else if (price < 0) errors.price = 'Harga tidak boleh minus. Tulis 0 kalau gratis.';
  else if (price > 0 && price < MIN_PRICE) errors.price = 'Minimal Rp 10.000 per kursi, atau 0 kalau gratis.';
  else if (price > 5_000_000) errors.price = 'Terlalu mahal, maksimal Rp 5.000.000.';

  if (form.image.trim() && !/^https?:\/\/\S+\.\S+/.test(form.image.trim())) {
    errors.image = 'Alamat gambar harus diawali http:// atau https://.';
  }
  return errors;
}

function Preview({ form }: { form: Form }) {
  const iso = isoDate(form.date);
  const date = iso ? dateParts(iso) : null;
  const price = priceNumber(form.price);
  const seats = wholeNumber(form.maxParticipants);
  const hm = toHM(form.time);
  return (
    <div className="band band--preview" aria-hidden="true">
      <p className="band-date">
        <span className="band-num fig">{date ? date.num : '--'}</span> <span className="band-mon">{date ? date.mon : 'Bulan'}</span>
      </p>
      <div className="band-main">
        <p className="band-title">{form.title || 'Judul kelasmu'}</p>
        <p className="band-when">
          {date ? date.day : 'Hari'}, <span className="fig">{hm ? clock(hm) : 'jam'}</span>&nbsp;{form.zone}
        </p>
        <p className="band-who">
          {form.category}, {form.mentor || 'Nama mentor'}, {form.location || 'lokasi kelas'}
        </p>
      </div>
      <div className="stub">
        <div className="stub-seat">
          <span className="stub-cap">{form.location === 'Online' ? 'Tiket no.' : 'Kursi no.'}</span>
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
  const now = useNow();
  const errors = useMemo(() => validate(form, today, now), [form, today, now]);
  const failing = Object.keys(errors) as (keyof Form)[];
  const parsedTags = useMemo(() => parseTags(form.tags), [form.tags]);
  const shown = tried ? new Set<string>(Object.keys(initial)) : touched;

  const handleChange = (field: keyof Form, value: string) => {
    const next =
      field === 'time'
        ? maskHM(value)
        : field === 'date'
          ? maskDate(value)
        : field === 'price'
          ? `${/^\s*(rp\s*)?-/i.test(value) ? '-' : ''}${groupDigits(value)}`
          : value;
    setForm((current) => ({ ...current, [field]: next }));
  };
  const handleBlur = (field: keyof Form) => {
    setTouched((current) => new Set(current).add(field));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTried(true);
    if (failing.length) {
      document.getElementById(failing[0])?.focus();
      return;
    }

    const id = createWorkshop({
      title: form.title.trim(),
      mentor: form.mentor.trim(),
      category: form.category,
      description: form.description.trim(),
      price: priceNumber(form.price),
      duration: Number(form.duration),
      maxParticipants: Number(form.maxParticipants),
      date: isoDate(form.date) ?? '',
      time: toHM(form.time) ?? '',
      zone: form.zone as Zone,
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
                placeholder="20/12/2026"
                autoComplete="off"
                help={isoDate(form.date) ? `Terbaca: ${dateRead(isoDate(form.date) ?? '')}` : 'Tanggal/bulan/tahun, misalnya 20/12/2026.'}
              />
              <div className="field field--time">
                <Field
                  {...common}
                  name="time"
                  label="Jam mulai"
                  inputMode="numeric"
                  placeholder="13.30"
                  autoComplete="off"
                  help="Format 24 jam, jam.menit."
                />
                <div className="field">
                  <label className="lbl" htmlFor="zone">
                    Zona
                  </label>
                  <select
                    id="zone"
                    className="select"
                    name="zone"
                    value={form.zone}
                    onChange={(event) => handleChange('zone', event.target.value)}
                  >
                    {zones.map((zone) => (
                      <option key={zone} value={zone}>
                        {zone}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <Field {...common} name="duration" label="Durasi (menit)" inputMode="numeric" placeholder="120" />
              <Field {...common} name="maxParticipants" label="Jumlah kursi" inputMode="numeric" placeholder="16" />
              <Field {...common} name="location" label="Lokasi" span placeholder="Jl. Kemang Raya 12, Jakarta Selatan" autoComplete="off" />
            </div>
          </fieldset>

          <fieldset className="form-set">
            <legend>Harga dan gambar</legend>
            <div className="form-fields">
              <Field
                {...common}
                name="price"
                label="Harga per kursi (Rp)"
                inputMode="numeric"
                placeholder="245.000"
                help="Tulis 0 kalau gratis. Selain itu minimal Rp 10.000."
              />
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
            <p className="status" data-kind={failing.length ? 'error' : 'ok'} role="status">
              {reason}
            </p>
            <button type="submit" className="btn" data-blocked={failing.length > 0 ? 'true' : undefined}>
              Terbitkan kelas
            </button>
          </div>
        </form>

        <aside className="sheet-preview" aria-label="Pratinjau tiket">
          <p className="preview-cap">Pratinjau tiket</p>
          <Preview form={form} />
        </aside>
      </div>
    </section>
  );
}
