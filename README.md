# NyayaSetu — DK Associated

React/Vite frontend with an Express API for advocate discovery, consultations, customer inquiries and case intake.

## Current UI redesign

See [UI redesign notes](docs/UI_REDESIGN.md) for the new Manrope design system, floating navigation, full screen mobile menu, homepage structure, word reveal tagline, motion, accessibility, external font dependencies and validation.

## Branded email notifications

New complaint, enquiry, customer booking and lawyer consultation emails now include a table-based HTML design in the website’s paper/oxblood palette, with a readable plain-text alternative. The email shows a reference and status, received time in IST, the submitted matter, contact information, relevant request details, and call/reply links when supplied. Empty fields, database IDs, raw arrays and internal workflow fields are omitted. Anonymous clients remain unnamed.

After replacing the source files, restart `npm run dev` (or restart your deployed backend). Submit a new request to receive the new format. Already-delivered emails and existing queued message snapshots are unchanged. Existing email credentials and saved complaints must be kept.

Run `npm run email:preview` to regenerate `docs/email-preview.html` using fictional sample contact data. No message is sent by that command. `npm run test:email-template` verifies privacy, escaping, conditional details and local time formatting.

The layout uses inline styling, presentation tables, system fonts and an Outlook width fallback; there are no remotely hosted images. Local browser previews were checked at 320, 375 and 700 pixels. Rendering may vary between mail applications; a live Gmail/Outlook inbox render has not been checked in this update.

## Loading and experience update

Deepak Kumar Singh is listed with 10 years of experience; all advocates have 8–10 years. Current roster values are shared by the frontend and API, including the browser demo roster.

The website now has a branded initial loading screen, route-level lazy loading with a skeleton fallback, and a site-wide request progress indicator. Data sections have skeletons, retry/error states, and image placeholders with failure fallbacks. Off-screen portraits use native lazy loading and asynchronous decoding; the main homepage portrait loads eagerly for a fast first screen. Reduced-motion settings disable shimmer/progress animations.

Browser checks with slowed requests verified skeletons on Home, Advocates, Services, Legal Hub and Case Tracker; correct experience values; lazy image attributes; missing-image fallbacks; request failure/retry; progress cleanup; and responsive layouts without runtime exceptions.

To install this update, stop the running site, extract the archive into the existing project folder and replace matching source files, then run `npm run dev`. Existing email settings, customer data and dependencies are excluded from the archive and should be retained. No new packages are required.

## Latest update

Read [EMAIL_FIX.md](EMAIL_FIX.md) for the email repair command and installation steps. The homepage now includes an election desk, a matching footer and 3-second highlights; advocate profiles have provisional chamber numbers 101–108.

## Run locally

```powershell
npm ci
npm run dev
```

Open http://localhost:5173. This starts both the frontend and the API on port 5000.
The default configuration uses the real API. Requests are persisted in `server/data/db.json`.
Do not use a static frontend alone for booking submissions.

## This update

- Advocate-attire portraits for Dileep Singh, Divyansh Singh and Hari Om Rana. Other portraits already show advocate attire. Original photographs remain available; the roster references the new PNG assets.
- `/lawyer-consultation`, accessible through **For Lawyers**, the footer and the customer consultation form.
- Lawyer name, email, mobile, city, State Bar Council, enrollment number, practice area, court, preferred mode/date/time, matter summary and consent.
- Server-calculated provisional fees: peer advice (30 minutes), INR 1,500; case strategy (60 minutes), INR 2,500; one document review (up to 10 pages), INR 3,500.
- Customer booking fees use the selected advocate/package; automatic specialist requests start at INR 1,500, subject to confirmation.
- No online payment is collected. Preferred appointments remain requests until chambers confirms them.
- Lawyer requests, customer bookings, visitor/homepage inquiries, complaints and case submissions create persisted email notifications addressed to the chambers desk.

## Activate email notifications

The receiving address is **hetukp12@gmail.com**, for the attention of Adv. Deepak Kumar Singh.
The recipient address alone does not provide permission or credentials to send email.

1. Create a Resend account and obtain an API key. Configure an approved sender using the official instructions: https://resend.com/docs/api-reference/emails/send-email
2. Copy `server/.env.example` to `server/.env` and fill in:

```env
PORT=5000
INTAKE_EMAIL=hetukp12@gmail.com
RESEND_API_KEY=your_private_key_here
EMAIL_FROM=DK Associated <desk@your-approved-domain.example>
```

The example sender is a placeholder: replace it with an address approved in your email-service account.
Do not put private credentials in a `VITE_` variable or commit `.env` files.
Restart the server after configuration changes. The server reads root `.env` first, then `server/.env` for unset values; avoid conflicting settings.

3. Submit a real request and check the destination inbox and your provider dashboard. Inbox delivery has not been verified in this update because no live credentials were supplied.
4. When Deepak Singh's mailbox is ready, change `INTAKE_EMAIL` for future notifications. Update `FIRM_CONTACT.email` in `src/data/mockDatabase.js` and the mail link in `src/components/Footer.jsx` for the public contact address.

Requests and email jobs are saved together before a delivery attempt. Without credentials, requests still save, and the UI explicitly says email is pending. Failed jobs retry with backoff while the server runs. Successful API acceptance is not a guarantee of inbox delivery. The adapter uses provider idempotency keys for retries.
Queued jobs retain their original recipient; changing INTAKE_EMAIL affects new requests.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite and Express |
| `npm run build` | Build frontend into dist |
| `npm run dev:server` | Run API and serve an existing production build |
| `npm run test:intake` | Validate intake and email behavior without sending real email |

For a single-host deployment, run `npm run build` and then `npm run dev:server`.
Express serves the production frontend and the API on the same origin, including SPA routes.
For separate frontend/API hosting, set `VITE_API_BASE_URL` to the backend API URL before building.
Persist `server/data/` on the host: the file-backed store is intended for a single server process and is not MongoDB.
The existing AI assistant supports optional provider keys; see `server/.env.example`.

## Verification

- Production build passed.
- Seven Node tests passed: intake acceptance/rejection, all provisional rates, fee tampering, unique references, customer cases/complaints, persisted outbox retries and the email adapter contract.
- Actual Chrome submissions passed for lawyer and customer consultation forms, with no runtime exceptions.
- New page checked at widths 320, 375, 768, 1181 and 1440 pixels.
- Live inbox delivery awaits configuration and a real delivery check.

## Important files

| File | Responsibility |
| --- | --- |
| `shared/consultationPricing.js` | Lawyer consultation choices and rates |
| `src/pages/LawyerConsultationPage.jsx` | Lawyer request form |
| `src/components/ConsultationForm.jsx` | Customer booking form |
| `server/routes/intake.js` | Validation, authoritative fees and request persistence |
| `server/services/emailNotifications.js` | Email adapter and persisted retry queue |
| `server/data/store.js` | Atomic file-backed storage |
| `scripts/test-intake.mjs` | Automated API and email tests |

## Design

The new consultation page uses an asymmetric editorial layout, navy #0f1e36, paper #faf9f6, brass #8f6318 and hairline #cfc7b4. It pairs the existing expressive serif with crisp body/monospace typography, native labelled controls, keyboard focus indicators, and explicit submitting/error/confirmation states.
