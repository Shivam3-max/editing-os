# Going live on Hostinger: editing-os.relytask.com

## How the paid flow works
1. `/buy`: the buyer creates an account (name, mobile = login ID, email, password) and accepts the no-refund terms.
2. The server creates a Razorpay order for ₹`PRICE_INR` and opens Razorpay Checkout.
3. On success, `/api/pay/verify` checks Razorpay's signature, marks the member paid and opens `/dashboard?welcome=1`.
4. Backup: `/api/razorpay/webhook` (`payment.captured`, `order.paid`) unlocks the member even if the buyer closed the tab.
5. Members log in at `/login` with mobile + password. `/dashboard`, `/api/member/prompts` and `/api/member/kit` work only for paid members.
6. `/admin` (phones in `ADMIN_PHONES`) lists members and payments, and lets you unlock, reset passwords and block.

Gated files live in `private/` (never in `public/`): `prompts.json` and `RelyTask-Editing-OS-Kit.zip`.
Database tables are created automatically on first request.

## Hostinger setup
1. **Database:** hPanel → Databases → MySQL Databases → create a database + user. Note the name, user and password.
2. **Node.js app:** hPanel → Websites → Add website → Node.js app → connect this GitHub repo, branch `main`.
   - Framework: Next.js · Node 20 or newer · Build: `npm run build` · Start: `npm start`
   - Domain: `editing-os.relytask.com` (Hostinger creates the subdomain/DNS if relytask.com is on Hostinger; otherwise add the record it shows you).
3. **Environment variables** (see `.env.example`):
   - `DATABASE_URL=mysql://USER:PASSWORD@localhost:3306/DATABASE`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (Razorpay → Account & Settings → API Keys, Live mode)
   - `RAZORPAY_WEBHOOK_SECRET` (the secret you type when creating the webhook)
   - `ADMIN_PHONES=98XXXXXXXX` (your 10-digit number; comma-separate several)
   - `PRICE_INR=1499`
4. Deploy. Open `/buy` and create your own account with the number in `ADMIN_PHONES`: owner numbers are unlocked without payment and can open `/admin`.
5. **Razorpay webhook:** Account & Settings → Webhooks → Add new webhook
   - URL `https://editing-os.relytask.com/api/razorpay/webhook`
   - Secret: a long random string, also put in `RAZORPAY_WEBHOOK_SECRET`
   - Active events: `payment.captured`, `order.paid`, `payment.failed`
6. Make sure **payment auto-capture** is on (Razorpay → Account & Settings → Payment capture → Automatic).

## Local development
```bash
cp .env.example .env.local   # fill DATABASE_URL with a local MySQL
npm run dev -- -p 3895
```
With no Razorpay keys in development, `/buy` shows a "Simulate payment" button so you can test the unlock. It is switched off in production.
