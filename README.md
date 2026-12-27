# Bechedaw.com – Client

The website for **Bechedaw.com**, a community marketplace for buying and selling pre-owned goods in Bangladesh.

| | Link |
|---|---|
| Live site | https://dealkoro-client.vercel.app |
| Live API | https://dealkoro-server.vercel.app |
| Client repository | https://github.com/faysaldevx/Dealkoro-client |
| Server repository | https://github.com/faysaldevx/Dealkoro-server |

## Purpose

Buying second-hand through social media groups means unverified sellers, no real search and risky payments. Bechedaw.com puts it in one place: admins approve sellers and listings, buyers search and pay securely by card, and reviews show which sellers can be trusted.

## Key features

**Everyone**
- Browse approved listings with server-side search, filters (category, condition, price, location), sorting and pagination. Filters live in the URL, so results can be shared.
- Listing pages with a photo gallery, seller rating and related items.
- Bechedaw Assistant: a Gemini chat that answers in English, Bangla or Banglish and recommends only listings that exist in the database.
- Contact form and newsletter sign-up.

**Buyers**
- Stripe Checkout, with cancel and retry. An item is held for one buyer while they pay.
- Order timeline, printable receipt, delivery confirmation and refund requests.
- Wishlist, notifications, and one review per delivered order.

**Sellers**
- Apply with business details and an identity document that only admins can open.
- Create, edit and delete listings with up to 6 photos.
- See paid orders, mark them shipped or delivered, and follow revenue per month.

**Admins**
- Approve sellers and listings, feature listings, and suspend or ban accounts.
- Manage categories, orders, refunds, transactions, reviews and contact messages.
- Marketplace statistics built with MongoDB aggregation pipelines.

## Test credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@bechedaw.test` | `Admin123` |
| Buyer (user) | `buyer@bechedaw.test` | `Buyer123` |
| Seller | `seller@bechedaw.test` | `Seller123` |

Stripe runs in test mode. Pay with card `4242 4242 4242 4242`, any future expiry date and any three-digit code.

## Run locally

You need Node.js 22 or newer and the [server](https://github.com/faysaldevx/Dealkoro-server) running on port 8000.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `BETTER_AUTH_URL` | Yes | Public URL of the client |
| `BETTER_AUTH_SECRET` | Yes | Random secret, for example from `openssl rand -base64 32` |
| `NEXT_PUBLIC_SERVER_URL` | Yes | URL of the Express API |
| `MONGODB_URI`, `DB_NAME` | Yes | Same database as the API |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | For Google sign-in | Google OAuth credentials |

Never commit `.env.local`.

## npm packages used

- **Framework:** `next`, `react`, `react-dom`, `typescript`
- **Styling and UI:** `tailwindcss`, `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `react-icons`
- **Animation, charts and toasts:** `motion`, `recharts`, `react-hot-toast`
- **Authentication:** `better-auth`, `@better-auth/mongo-adapter`, `mongodb`
- **Tooling:** `server-only`, `eslint`, `eslint-config-next`, `babel-plugin-react-compiler`
