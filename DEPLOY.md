# Going live on Hostinger: editing-os.relytask.com

## How the paid flow works
1. `/buy`: the buyer creates an account (name, mobile = login ID, email, password) and accepts the no-refund terms.
2. The server creates a Razorpay order for ₹`PRICE_INR` and opens Razorpay Checkout.
3. On success, `/api/pay/verify` checks Razorpay's signature, marks the member paid and opens `/dashboard?welcome=1`.
4. Backup: `/api/razorpay/webhook` (`payment.captured`, `order.paid`) unlocks the member even if the buyer closed the tab. `refund.processed` with a full refund locks the account again.
5. Members log in at `/login` with mobile + password. `/dashboard`, `/api/member/prompts` and `/api/member/kit` work only for paid members.
6. `/admin` (phones in `ADMIN_PHONES`) lists members and payments, and lets you unlock, reset passwords and block.

Gated files live in `private/` (never in `public/`): `prompts.json` and `RelyTask-Editing-OS-Kit.zip`.
Database tables are created automatically on first request.

## Hostinger setup (same pattern as ShootKaro)
Target: Hostinger Business account `u642336789` (the one that hosts relytask.com and shootkaro.relytask.com) → **Node.js Web App**.

| Setting | Value |
|---|---|
| Source | GitHub `Shivam3-max/editing-os`, branch `main`, auto-deploy on push |
| Framework | Next.js |
| Node version | 24 (20.9+ works) |
| Install / Build / Start | `npm install` / `npm run build` (= `next build --webpack`) / `npm start` (`next start` reads Hostinger's `PORT`) |

**Why webpack and a plain `next.config.mjs`:** Hostinger's build server has an older glibc (no `GLIBC_2.29`), so Next's native compiler can't load there. Next falls back to its WebAssembly compiler, which can't run Turbopack or compile a TypeScript config; the first deploy failed exactly that way. Tailwind runs through `postcss.config.mjs`. Other Next sites on this account (relytask.com, mgmpackaging.in) build the same way. `npm run dev` still uses Turbopack locally.

Everything the build needs (Tailwind, TypeScript, types) is in `dependencies`, so the build also works when the host installs with `NODE_ENV=production` and skips devDependencies. A clean `NODE_ENV=production npm ci && npm run build` was rehearsed.

1. **Database:** `u642336789_editingos`, created with Hostinger's "set up website database", which wrote `DATABASE_URL` and `DB_*` into the app's environment (host `localhost`; the app connects over 127.0.0.1 itself). Tables are created on the first request. The generated password is only in hPanel, so add other variables in hPanel: the API call that sets variables replaces the whole set and would drop `DATABASE_URL`.
2. **Web App:** hPanel → Websites → Add website → Node.js Web App → import the GitHub repo with the settings above.
3. **Environment variables** (Web App → Environment variables; see `.env.example`). The API call that sets them replaces the **whole** set, so always send every key:
   - `DATABASE_URL` (already set, see step 1; if you ever set it by hand use `mysql://USER:PASSWORD@127.0.0.1:3306/DATABASE`, **127.0.0.1, not localhost** (Node may resolve localhost to IPv6 `::1`, which the DB user isn't allowed from). URL-encode special characters in the password (`@` → `%40`, `#` → `%23`, `/` → `%2F`).
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (test keys first, then Live)
   - `RAZORPAY_WEBHOOK_SECRET` (the secret you type when creating the webhook)
   - `ADMIN_PHONES=98XXXXXXXX` (10 digits; comma-separate several)
   - `PRICE_INR=1499`
4. **Domain + SSL:** attach `editing-os.relytask.com` (relytask.com's DNS is on Hostinger), install the free SSL, force HTTPS.
5. Deploy. Open `/buy` and create your own account with the number in `ADMIN_PHONES`: owner numbers are unlocked without payment and can open `/admin`.
6. **Razorpay webhook:** Account & Settings → Webhooks → Add new webhook
   - URL `https://editing-os.relytask.com/api/razorpay/webhook`
   - Secret: a long random string, also put in `RAZORPAY_WEBHOOK_SECRET`
   - Active events: `payment.captured`, `order.paid`, `payment.failed`, `refund.processed`
   - Add `editing-os.relytask.com` under Website/App details on the RelyTask Razorpay account if asked.
7. Make sure **payment auto-capture** is on (Razorpay → Account & Settings → Payment capture → Automatic).

Gated files (`private/prompts.json`, `private/RelyTask-Editing-OS-Kit.zip`) are committed and read from the deploy folder; no data lives on disk, so redeploys lose nothing (state is all in MySQL).

## End-to-end test
`scripts/e2e-test.mjs` runs 87 checks against a **production build** (`npm run build && npm start`): public pages and security headers, gated files not public, sign-up validation, checkout signature (forged / other member's order refused), webhook unlock (unsigned, wrong secret and underpaid refused; idempotent), dashboard / prompts / kit gating, login / logout, admin unlock / block / unblock / reset, and the brute-force lock.
It uses fake Razorpay keys and seeds orders straight into the database, so it needs a **throwaway** database (it deletes its test members and the `ADMIN_PHONES` account). Start the server and the test with the same values:
```bash
export DATABASE_URL=mysql://eos:pw@127.0.0.1:3306/eos_test RAZORPAY_KEY_ID=rzp_test_fake RAZORPAY_KEY_SECRET=e2e_secret RAZORPAY_WEBHOOK_SECRET=e2e_hook ADMIN_PHONES=9000000001 RAZORPAY_API_BASE=http://127.0.0.1:3897
npm run build && PORT=3896 npm start &
npm run test:e2e -- http://127.0.0.1:3896
```
Note: with `cacheComponents` on, Next answers a gated page with the static shell (HTTP 200) and redirects inside the stream; the browser lands on `/login` and no member data is sent. The test accepts either form.

## After deploy (manual check with Razorpay test keys)
1. `curl -I https://editing-os.relytask.com` shows `strict-transport-security` and `x-content-type-options`; `http://` redirects to `https://`.
2. Buy with a Razorpay test card / UPI → lands on `/dashboard?welcome=1`; prompts load; kit downloads.
3. Pay again on a second account and close the tab before the success screen: the webhook must still unlock it (check `/admin`).
4. Watch the browser console during checkout for errors.
5. Switch to Live keys + live webhook secret, redeploy, make one real ₹ payment and refund it from the Razorpay dashboard.

## Local development
```bash
cp .env.example .env.local   # fill DATABASE_URL with a local MySQL
npm run dev -- -p 3895
```
With no Razorpay keys in development, `/buy` shows a "Simulate payment" button so you can test the unlock. It is switched off in production.
