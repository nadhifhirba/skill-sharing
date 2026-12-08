# Skill Sharing

Workshop marketplace for Jakarta: browse and filter workshops, publish one, and book a
seat.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production build: `npm run build && npm start`.

## Status

Prototype. Workshop data is seeded in `src/lib/seed.ts`; workshops you create and
bookings you make persist in `localStorage`. Booking is a local state change — there is no
payment, no email confirmation and no organiser dashboard yet. Filters and sorting run
client-side over the seeded list.
