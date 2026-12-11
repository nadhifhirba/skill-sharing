import { codeFor, startsAt, type Zone } from './format';
import type { Booking } from './store';

const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

const escape = (text: string) => text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

function fold(line: string) {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = ` ${rest.slice(74)}`;
  }
  out.push(rest);
  return out.join('\r\n');
}

export function placeOf(booking: Pick<Booking, 'venue' | 'location'>) {
  if (booking.location === 'Online') return booking.venue ?? 'Online';
  return booking.venue ? `${booking.venue}, ${booking.location}` : booking.location;
}

export function mapLink(booking: Pick<Booking, 'venue' | 'location'>) {
  if (booking.location === 'Online') return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeOf(booking))}`;
}

export function icsFor(booking: Booking, minutes: number) {
  const start = startsAt(booking.date, booking.time, (booking.zone ?? 'WIB') as Zone);
  const end = new Date(start.getTime() + minutes * 60_000);
  const code = codeFor(booking.id);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kelas//Tiket//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.id}@kelas`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escape(`${booking.title} (kursi ${booking.seat ?? '-'})`)}`,
    `LOCATION:${escape(placeOf(booking))}`,
    `DESCRIPTION:${escape(
      `Tiket ${code}${booking.holder ? ` atas nama ${booking.holder}` : ''}. Mentor ${booking.mentor}. Bayar di lokasi. Datang 15 menit lebih awal.`,
    )}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:-PT2H',
    `DESCRIPTION:${escape(`${booking.title} mulai dua jam lagi`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return `${lines.map(fold).join('\r\n')}\r\n`;
}

export function downloadIcs(booking: Booking, minutes: number) {
  const blob = new Blob([icsFor(booking, minutes)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `kelas-${codeFor(booking.id).toLowerCase()}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
