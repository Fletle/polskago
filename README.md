# PolskaGo

Duolingo-inspired (but original) learning MVP for Karta Polaka history and culture preparation.

## Included

- Russian, Ukrainian, Belarusian, Polish and English UI
- Four-question interactive trial lesson
- Adaptive study load based on exam date, daily minutes and pace
- Structured learning-path curriculum for Polish language and culture
- Honest proof/review section without fabricated testimonials
- Pricing comparison
- Stripe subscription Checkout with a transparent demo fallback
- Server-side accounts with scrypt password hashing and revocable opaque sessions
- SQLite-backed progress, spaced repetition, subscription state and auth throttling
- Signature-verified, idempotent Stripe subscription webhooks
- Responsive desktop/mobile design

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Test and build

```bash
npm test
npm run lint
npm run build
```

## Stripe test mode

1. Copy `.env.example` to `.env.local`.
2. Put a Stripe **test** secret in `STRIPE_SECRET_KEY`.
3. Restart `npm run dev`.
4. Choose a paid plan. The backend creates a recurring PLN Checkout Session.

Without a Stripe key, paid-plan buttons intentionally open `/checkout/demo`: no charge is made.

## Deployment constraints

- The current SQLite store is intended for local development or a **single Node.js instance with a persistent disk**. Do not deploy it to ephemeral or horizontally scaled serverless instances. Migrate the store to a shared managed database first if multiple application instances are required.
- Auth throttling is stored in the same database. When deployed behind a reverse proxy, the proxy must overwrite (not append untrusted client values to) `X-Forwarded-For`/`X-Real-IP` before requests reach the app.
- Keep `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` exclusively in server-side environment configuration. Stripe entitlement changes are accepted only from signature-verified webhooks; the success URL never grants access.
- Local application data is written below `.data/`, which is excluded from version control.

## Before public launch

- Editorially fact-check every lesson. The seed notes contain typos and at least one incorrect date in raw form; the public curriculum must not ship directly from raw notes.
- Choose and test the production database/deployment topology, backups and migrations.
- Add email verification, account recovery/deletion and a non-enumerating registration flow.
- Add production monitoring and test the full Stripe lifecycle in Stripe test mode.
- Replace the current MVP price hypothesis if needed.
- Add only verified beta-user reviews.

## Source policy

The supplied markdown notes are treated as seed material, not as an unquestioned authoritative source. Obvious language errors are normalised and public claims should be checked against reliable Polish historical sources before launch.
