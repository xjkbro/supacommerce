# supacommerce v2

Next.js 14 storefront + admin, running on **MySQL** via **Prisma 7** (data, auth) and **MinIO / any S3** (files).
Supabase has been removed.

## Setup

1. `npm install` (also generates the Prisma client)
2. `cp .env.example .env.local` and fill in:
    - `DATABASE_URL`: your MySQL 8 server. The database is created by the first migration if it
      doesn't exist (needs CREATE privilege).
    - `S3_*` / `NEXT_PUBLIC_STORAGE_URL`: your MinIO. Files go in one bucket (`S3_BUCKET`,
      e.g. `supacommerce`) in the folders `products/`, `downloads/`, `posts/`, `categories/`,
      `avatars/`. The bucket needs anonymous **read** (`mc anonymous set download local/supacommerce`).
    - `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`: the first admin account
3. `npm run db:migrate`: applies `prisma/migrations` (`prisma migrate deploy`)
4. `npm run db:seed`: imports `src/data/real-data/products.csv` (3,097 products) and creates the admin
5. `npm run dev` and sign in at http://localhost:3000/login. The admin panel is at `/admin`.

Stripe and Upstash rate limiting are optional; the app runs without their keys.

## Deploy (Dokploy)

`docker-compose.yml` deploys only the app; MySQL and MinIO are separate services.

1. Create a **Docker Compose** service in Dokploy pointing at this repo (compose path `docker-compose.yml`).
2. **Environment** tab: the variables from `.env.example`. `DATABASE_URL` and `S3_ENDPOINT` must be
   reachable from the containers (Dokploy service names on `dokploy-network`, or public hosts),
   not `127.0.0.1`. `NEXT_PUBLIC_STORAGE_URL` is the bucket's public URL as seen by browsers; it is
   built into the bundle, so changing it needs a redeploy.
3. **Domains** tab: add the domain for service `app`, port `3000`.
4. Deploy. Each deploy runs the `migrate` service (`prisma migrate deploy`) first; `app` starts
   only if it succeeds.
5. First deploy: set `SEED_ON_DEPLOY=true` to import the products and create the admin
   (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`), then remove it. Re-running it is harmless.

## Database workflow (Prisma)

| Command | What it does |
| --- | --- |
| `npm run db:migrate:dev -- --name add-x` | After editing `prisma/schema.prisma`: writes a new migration and applies it (dev only) |
| `npm run db:migrate` | Applies pending migrations (`migrate deploy`); use this in prod |
| `npm run db:generate` | Regenerates the client in `lib/generated/prisma` (also runs on install/build) |
| `npm run db:seed` | Runs `prisma/seed.mjs` |
| `npm run db:studio` | Opens Prisma Studio to browse and edit data |

## Layout

| Path | What |
| --- | --- |
| `prisma/schema.prisma` | Data model (snake_case fields match the columns and the UI) |
| `prisma/migrations/` | Migration history; commit these |
| `prisma.config.mjs` | Prisma CLI config (loads `.env.local`, then `.env`) |
| `lib/prisma.js` | Shared Prisma client and `plain()` (Decimal to number, Date to ISO string) |
| `lib/auth.js` | bcrypt passwords, httpOnly session cookie (`sessions` table), `getCurrentUser`, admin checks |
| `lib/storage.js`, `lib/storage-url.js` | S3/MinIO access and public object URLs |
| `lib/data/*` | Read queries used by Server Components and API routes |
| `app/actions/*` | Server Actions for every mutation (each checks the session/role server-side) |

To make an existing user an admin: `UPDATE users SET role = 'admin' WHERE email = '...';` (or use Prisma Studio).

---

-   Shadcn

This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/api-routes/introduction) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `pages/api/hello.js`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/api-routes/introduction) instead of React pages.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

-   [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
-   [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
