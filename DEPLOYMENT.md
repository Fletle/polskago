# PolskaGo deployment — Railway

Railway is the target host because PolskaGo currently stores accounts, paid access and learning progress in SQLite. A serverless filesystem such as a default Vercel deployment would not preserve this data reliably.

## 1. Verify locally

```bash
npm ci
npm test
npm run lint
npm run build
```

The production image is defined by `Dockerfile`; Railway reads `railway.json` and checks `/api/health` before routing traffic.

## 2. Create the Railway service

1. Put this folder in a GitHub repository.
2. In Railway, create a project from that repository.
3. Generate a public Railway domain for the service.
4. Add a Railway Volume to the service with mount path `/data`.
5. Keep a single replica while SQLite is used.

The volume is mandatory. Without it, registrations and progress can disappear after a redeploy.

## 3. Set variables

Start from `.env.example` and set:

```text
NEXT_PUBLIC_APP_URL=https://<generated-domain>
NEXT_PUBLIC_CHECKOUT_MODE=interest
TRUSTED_PROXY=1
POLSKAGO_DATABASE_PATH=/data/polskago.db
```

`interest` is the safe validation mode: the paid CTA opens registration and records a beta applicant without charging them.

Do not add Stripe variables until real payment testing is intended. To enable payments, set all three values together:

```text
NEXT_PUBLIC_CHECKOUT_MODE=live
STRIPE_SECRET_KEY=<secret key>
STRIPE_WEBHOOK_SECRET=<webhook signing secret>
```

Configure the Stripe webhook endpoint as:

```text
https://<generated-domain>/api/stripe/webhook
```

Subscribe it to the subscription lifecycle events used by the app. Paid access is granted only by a signature-verified webhook, never by the success URL.

## 4. Production smoke test

After the first deployment:

1. `GET /api/health` returns `200` and `{ "status": "ok" }`.
2. Open the site in a private browser window.
3. Finish the four-question trial.
4. Confirm that the final CTA opens account registration.
5. Register a disposable test account, sign out and sign in again.
6. Redeploy or restart the service.
7. Confirm that the same account still signs in. This proves that `/data/polskago.db` is mounted persistently.
8. Verify the page at 320 px, 390 px and desktop widths with no horizontal overflow or console errors.

## Operational limits

- Run one Railway replica while using SQLite and its WAL journal.
- Enable Railway volume backups before accepting real payments.
- Do not deploy the database file from `.data/`; production creates it on `/data`.
- A Railway healthcheck validates deployment startup, not continuous uptime monitoring.
