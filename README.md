This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## CI/CD

GitHub Actions runs the `CI/CD` workflow on pull requests to `main` and pushes to
`main`. It validates the Prisma schema, generates the Prisma client, runs lint
and TypeScript checks, and builds the app. CI uses placeholder database/auth
values and does not connect to or modify a real database.

The same workflow deploys to Vercel after CI passes:

1. Link the GitHub repository to the Vercel project.
2. Add `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` under GitHub
   **Settings → Secrets and variables → Actions**. The workflow skips preview
   deployment for forked pull requests where GitHub withholds secrets.
3. Configure `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, and
   `AUTH_TRUST_HOST=true` in the Vercel Preview and Production environments.
   Add Cloudinary variables when media uploads are enabled.
4. Disable automatic Git deployments in Vercel to avoid duplicate deployments;
   this workflow creates previews for pull requests and production deployments
   for pushes to `main`.
5. Protect `main` in GitHub and require the `CI/CD / Validate` check before
   merging.

CI intentionally does not run `prisma migrate deploy`: migrations change the
target database and should use the production `DIRECT_URL` in a separately
controlled deployment step. Before deploying a schema change, run
`npm run db:deploy` with the production database environment configured.

## Google Search

The public site exposes `robots.txt` and `sitemap.xml` at
`https://kkn120-sukamenak.vercel.app`. Add the production domain to Google
Search Console and submit `/sitemap.xml` to help Google discover public pages.
Google decides when and whether pages are indexed; publishing a sitemap cannot
guarantee search placement.

The admin uploads team photos and Program Kerja/Kegiatan cover images directly
to Cloudinary with short-lived signed uploads. The admin can also manage
background images, titles, and subtitles for the home page and each public
menu from **Tampilan Halaman**. Managed Cloudinary asset IDs are saved with
their records, and replacing or deleting a managed image cleans up the old
asset when Cloudinary is available. Apply pending database migrations before
deploying schema changes.

## Profil Desa

The village profile is a database-driven module with an interactive
OpenStreetMap map, statistics, narrative sections, agricultural potentials,
farmer groups, and cited data sources. It is managed from the **Profil Desa**
group in the admin sidebar and published at `/profil-desa`.

To apply the additive migration and load the initial historical data:

```bash
npm run db:deploy
npm run db:seed:village
```

See [`docs/FORK_VILLAGE_PROFILE.md`](docs/FORK_VILLAGE_PROFILE.md) for the data
model, security rules, upload prefixes, and a fork checklist for other villages.
