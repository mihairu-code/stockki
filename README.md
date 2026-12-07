# Stockki

[![CI](https://github.com/mihairu-code/stockki/actions/workflows/ci.yml/badge.svg)](https://github.com/mihairu-code/stockki/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/mihairu-code/stockki)](https://github.com/mihairu-code/stockki/releases)
[![License: MIT](https://img.shields.io/github/license/mihairu-code/stockki)](LICENSE)

<img src="docs/screenshots/banner-en.jpg" alt="Stockki: Home in a phone frame, adding a product, and Home and Shopping in the dark theme">

A shared home pantry and shopping list, as a PWA for phones. In Russian, English, Japanese
and Vietnamese. [По-русски](README.ru.md)

**Live:** [stockki.vercel.app](https://stockki.vercel.app) ·
[about](https://stockki.vercel.app/about) · [data and privacy](https://stockki.vercel.app/privacy)

**Status:** finished and maintained. I closed active development in December 2026 at 1.11;
bugs still get fixed.

**What's interesting in the code:**

- **The iPhone keyboard.** Sheets stand right on the keyboard in Safari and in the Home
  Screen app; what it took is in the [iPhone notes](docs/en/ios-notes.md) and
  [decision 0010](docs/en/decisions/0010-sheet-from-current-viewport.md).
- **Old versions don't break.** During a deploy the old and the new app share one database,
  so migrations only add ([decision 0004](docs/en/decisions/0004-safe-updates.md)).
- **RLS and migrations under test.** Every migration and access policy runs on embedded
  Postgres (PGlite) as part of `npm test` — [supabase/tests](supabase/tests).
- **Layer boundaries are a test.** [`fsdBoundaries.test.ts`](src/app/fsdBoundaries.test.ts)
  fails if a layer imports upwards or a module is reached past its `index.ts`
  ([decision 0029](docs/en/decisions/0029-simpler-fsd-by-section.md)).
- **No sign-up first, Google later.** A home exists from the first launch; signing in with
  Google moves the device's data into the account
  ([decision 0005](docs/en/decisions/0005-google-account-merge.md)).
- **Realtime straight into the cache.** Other people's changes patch the TanStack Query
  cache instead of refetching everything
  ([decision 0013](docs/en/decisions/0013-realtime-into-cache-kept-tabs.md)).

Every product has two independent marks: whether it's at home (a dot on the icon) and
whether it's on the shopping list (the "+ / −" button). A product that runs out goes to
the shopping list by itself and comes back to its section once bought. Sections are
your own — "Fridge", "Pantry", "Snacks". Several people share one home and see each
other's changes live. One person can keep several homes.

What's in it:

- no sign-up: a home is created on first launch, other people join with a one-time link;
  Google sign-in is optional and merges the device's data into the account;
- up to three homes of your own and five in all, switched from the avatar; a home can be
  left, handed over or deleted, and the account deleted with all its data;
- drag and drop for products, sections, homes and the shopping list, with keyboard and
  screen reader support;
- swipe for edit and delete, delete with "Undo", one name — one thing across home and
  shopping; search over the home at the bottom of the screen, under the thumb;
- getting started in five spotlight windows, then tips over the first days;
- light and dark themes, ten accent colors, a koi pond, dots or a plain background,
  a "not by colour alone" mode for the stock dots, four languages;
- an install guide for every device, with a choice of seven app icons before installing;
- a feedback form in the settings that shows everything it sends before sending.

## Run

```bash
npm install
npm run dev
```

Without any settings the app starts in **demo mode**: data lives in the browser's
`localStorage`, tabs of the same browser sync with each other. Enough to try every flow.

| Command | What it does |
| --- | --- |
| `npm run dev` | dev server |
| `npm test` | tests: MVP acceptance criteria on the local storage, migrations and RLS on embedded Postgres |
| `npm run build` | type check and build into `dist/` (with manifest and service worker) |
| `npm run preview` | serve the build locally — this is where PWA install can be checked |
| `npm run lint` | oxlint |

## Connect Supabase

1. Create a project on supabase.com.
2. Apply the migrations from `supabase/migrations/` in order — in the SQL Editor or with
   `supabase db push`.
3. Authentication → Sign In / Providers → turn on **Allow anonymous sign-ins**.
4. Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` (the public key only, never the service-role one).

No email setup is needed: there's no sign-up. A user and a home are created on first
launch, other people join with a one-time link.

### Google sign-in (optional)

Until the Google provider is enabled in Supabase, the app behaves as if it didn't exist.

1. [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services →
   OAuth consent screen**: External, app name and support email, then **Publish app**.
2. **Credentials → Create credentials → OAuth client ID**, Web application. Authorized
   redirect URI: `https://<project>.supabase.co/auth/v1/callback`.
3. Supabase → Authentication → Sign In / Providers → **Google**: enable, paste the
   Client ID and secret.
4. Supabase → Authentication → URL Configuration: **Site URL** is the app address; add
   `http://localhost:5173/**` to **Redirect URLs** for development.

How the merge with a device's anonymous user works is in
[decision 0005](docs/en/decisions/0005-google-account-merge.md).

## Updates

A deploy replaces only the app files; data stays in Supabase. For a while the old and the
new version work with the same database, so migrations only add, and there's no lazy
loading. The rules are in [decision 0004](docs/en/decisions/0004-safe-updates.md).

## How it's built

```
src/
  app/        startup, routes, providers (auth, merge, household gates), styles
    layout/   layout, header, tabs, SheetHost
  pages/      home, shopping, settings; start — welcome, "no homes yet", merge choice
  features/   actions by section: homes (home sheets, name, invite, leaving; menu/ — the
              homes menu), stock (product and section sheets, search), shopping
              (purchase, manual item), tips, install, feedback, account
  entities/   data by section: homes (home, member, invite), stock (product, section),
              shopping (manual items, the list) — queries, mutations, rules
  shared/     api (storage contract, local and Supabase backends, cache), i18n,
              lib (small standalone modules), ui (shared elements, sheets)
supabase/
  migrations/ schema, RLS policies, RPC
  tests/      migrations + RLS checked on PGlite
tests/        vercel.json (headers, routing) and the static pages in public/
```

Layers follow a simpler Feature-Sliced Design: a layer imports only the layers below it,
modules of one layer don't know each other, from outside a module is reached only through
its `index.ts`. Inside a module files are flat, with no `ui/`, `model/`, `api/` folders
([decision 0029](docs/en/decisions/0029-simpler-fsd-by-section.md)). A test checks the
boundaries.

More in [docs/en](docs/en): the [product brief](docs/en/product-brief.md),
[decisions](docs/en/decisions), a [dev diary](docs/en/diary.md) and
[iPhone notes](docs/en/ios-notes.md) — what Safari and the Home Screen app do to sheets
and the keyboard. What changed in each version is in [Releases](https://github.com/mihairu-code/stockki/releases) and
[CHANGELOG](CHANGELOG.md), how to make changes is in [CONTRIBUTING](CONTRIBUTING.md).

## License

[MIT](LICENSE)
