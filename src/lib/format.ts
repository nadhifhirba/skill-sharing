const rp = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const TZ = 'Asia/Jakarta';
const dayFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'long', timeZone: TZ });
const shortFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: TZ });
const longFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ });
const todayFmt = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: TZ,
});
const isoFmt = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: TZ });
const momentFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: TZ,
});

export const todayISO = () => isoFmt.format(new Date());

export const dayLabel = (iso: string) => todayFmt.format(new Date(iso));

export function toDMY(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

export function fromDMY(raw: string) {
  const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(raw.trim());
  if (!m) return null;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function maskDMY(raw: string) {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  const parts = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean);
  return parts.join('/');
}

export const rupiah = (value: number) => rp.format(value).replace(/\s+/g, '\u00a0');

export function dateParts(iso: string) {
  const date = new Date(iso);
  const [num, mon] = shortFmt.format(date).split(' ');
  const short = `${num} ${mon}`;
  return {
    day: dayFmt.format(date),
    num,
    mon,
    short,
    long: longFmt.format(date).replace(/ /g, ' '),
  };
}

export const clock = (time: string) => time.replace(':', '.');

export function hours(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m}\u00a0menit`;
  return m ? `${h}\u00a0jam ${m}\u00a0menit`.replace(' ', '\u00a0') : `${h}\u00a0jam`;
}

export const moment = (iso: string) => `${momentFmt.format(new Date(iso)).replace(',', '')}\u00a0WIB`.replace(/\s+/g, '\u00a0');

export function codeFor(seed: string) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const digits = (hash >>> 0) % 10000;
  return `KLS-${String(digits).padStart(4, '0')}`;
}

export type Zone = 'WIB' | 'WITA' | 'WIT';
export const zones: Zone[] = ['WIB', 'WITA', 'WIT'];
const offsets: Record<Zone, number> = { WIB: 7, WITA: 8, WIT: 9 };

export function startsAt(date: string, time: string, zone: Zone = 'WIB') {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh - offsets[zone], mm));
}

export function toHM(raw: string) {
  const m = /^(\d{1,2})[.:](\d{2})$/.exec(raw.trim());
  if (!m) return null;
  const [h, min] = [Number(m[1]), Number(m[2])];
  if (h > 23 || min > 59) return null;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

export function maskHM(raw: string) {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}.${digits.slice(2)}` : digits;
}

export function daysInMonth(month: number, year: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const monthName = (month: number) => monthNames[month - 1] ?? '';

export const groupDigits = (raw: string) => {
  const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};
