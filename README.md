# ClinicFlow

ClinicFlow is a demo-ready clinic queue and appointment automation system built with Next.js and Tailwind CSS.

## What this app includes

- Modern landing page with startup-quality UX.
- Walk-in queue registration with digital queue number.
- Appointment booking with date, time slot, doctor and service selection.
- QR code generation for appointment check-in.
- Live queue dashboard and queue progress tracking.
- Admin panel to call next patient, skip, complete, and cancel.
- Analytics summary with clinic throughput and appointment ratio.
- Local mock backend powered by a sample JSON database.

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open the app in your browser:

   ```bash
   http://localhost:3000
   ```

## Pages

- `/` — Landing page and product overview.
- `/clinic` — Booking and walk-in queue experience.
- `/admin` — Clinic operations dashboard and queue controls.

## Project structure

- `pages/` — Next.js pages for the public app and API endpoints.
- `lib/mock-db.ts` — Local mock backend persistence and queue logic.
- `data/clinic-state.json` — Sample data for services, doctors, and appointments.
- `styles/globals.css` — Global Tailwind styling.
- `tailwind.config.js` — Tailwind configuration.

## Notes

- The app is demo-ready and uses a mock backend so you can explore all flows locally.
- QR check-in and queue controls are fully functional in the admin route.
- Appointment priorities and walk-in queue logic are simulated with a local data store.
