const rp = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const dayFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'long' });
const shortFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' });
const longFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const momentFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const rupiah = (value: number) => rp.format(value).replace(/\s+/g, '\u00a0');

export function dateParts(iso: string) {
  const date = new Date(iso);
  const [num, mon] = shortFmt.format(date).split(' ');
  return {
    day: dayFmt.format(date),
    num,
    mon,
    long: longFmt.format(date),
  };
}

export const clock = (time: string) => time.replace(':', '.');

export const moment = (iso: string) => momentFmt.format(new Date(iso)).replace(/\s+/g, '\u00a0');

export function codeFor(seed: string) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const digits = (hash >>> 0) % 10000;
  return `KLS-${String(digits).padStart(4, '0')}`;
}
