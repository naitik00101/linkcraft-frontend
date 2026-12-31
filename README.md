# LinkCraft Web

The LinkCraft UI in Next.js: the public site, auth screens and five role workspaces. All data comes from the NestJS API in the separate `linkcraft-backend` repository: auth, listings, events, freelancers, applications, messages, the contact form and every dashboard view. For demo content, run `npm run seed` there.

## Run it

```bash
npm install
npm run dev
```

Start `linkcraft-backend` first, on `http://localhost:5000`. Next proxies `/api/*` there, so the browser sees one origin. No env file is needed in development; to point at another backend, set `API_ORIGIN` and `NEXT_PUBLIC_API_ORIGIN`, for example `API_ORIGIN=http://localhost:4000 npm run dev`. Set `FRONTEND_URL` to this app's URL in both this `.env` (canonical, Open Graph, sitemap and robots links) and the backend `.env` (email links, Google sign-in redirect, allowed origins).

`contracts/` is a copy of the shared zod schemas (`@linkcraft/contracts`), built on `npm install`. The `linkcraft-backend` repository is the source of truth: when it changes, copy `contracts/` here and run `npm run build:contracts`.

Do not run `npm run build` while `npm run dev` is running; both write to `.next`.

## Routes

- Marketing (`app/(marketing)`): `/`, `/explore`, `/freelancers`, `/freelancers/[slug]`, `/events`, `/events/[slug]`, `/founders`, `/for-freelancers`, `/how-it-works`, `/about`, `/contact`, `/legal`
- Auth (`app/(auth)`): `/login`, `/signup` (supports `?role=freelancer|company|organizer`), `/reset`, `/reset-password`, `/verify-email`. `/login` and `/signup` accept `?next=` (internal paths only); `middleware.ts` sends visitors without a session from `/dashboard` to `/login?next=…`
- Workspaces: `/dashboard/[role]/[view]` for `member`, `freelancer`, `company`, `organizer`, `admin`. For example `/dashboard/company/applications`.

## Structure

```
app/                     routes only. Pages compose components and read data.
components/ui/           primitives: Button, Badge, Input, Select, FormField, PillTabs…
components/              site pieces: Hero, SiteHeader, SiteFooter, cards, GateProvider…
components/listings/     search + filter lists (explore, freelancers, events)
components/forms/        react-hook-form + zod forms
components/dashboard/    workspace shell (DashboardFrame) and the block renderer
config/                  site, marketing nav and dashboard role config
lib/api/                 typed API client: client.ts (fetch wrapper), domain.ts (one function per endpoint)
lib/dashboard-live/      one file per role: loads API data and turns it into dashboard blocks
lib/                     utils (cn, initials…), validations (zod), icon paths
hooks/                   toast, list search, loading helpers
types/                   shared TypeScript types
app/globals.css          the LinkCraft theme (Aether style, light blue). No Tailwind.
public/threads.mp4       looping hero background
```

## Conventions

- **Primitives use `cva` + `forwardRef`.** Variants map to the theme's CSS classes, so `buttonVariants({ variant: "light", size: "lg" })` gives `btn l r`. Use `buttonVariants` on a `<Link>` when a link should look like a button.
- **Server components by default.** `"use client"` only where there is state or browser events: forms, filters, the dashboard frame, tables, toggles.
- **Config-driven nav and workspaces.** Menus live in `config/`. A workspace view is an array of typed blocks (`types/dashboard.ts`) rendered by `components/dashboard/block-renderer.tsx`. To add a view: add a nav item in `config/dashboard.ts` and its view in `lib/dashboard-live/<role>.ts`. To add a new kind of block: add it to the `Block` union and to the renderer `switch`. TypeScript will flag any case you miss.
- **Validation in one place.** Zod schemas in `lib/validations/`, wired with `@hookform/resolvers/zod`.
- **Search and tab live in the URL** (`?q=`, `?tab=`), so those can be shared and survive a refresh.
- **Places** use `components/forms/location-select.tsx` (country, then state, then city). The lists come from the `@countrystatecity/countries-browser` package through jsDelivr, so no API key is needed. If the CDN is down, the fields become text boxes.
- **Public dates** are shown in the zone set in `config/site.ts` (India time), because pages render on a UTC server.
- kebab-case file names, `@/` import alias, imports sorted by Prettier.

## Going to production

1. Deploy `linkcraft-backend` before this app whenever `contracts/` changed: new screens call new endpoints.
2. Set the variables in `.env.example` (`API_ORIGIN`, `NEXT_PUBLIC_API_ORIGIN`, `FRONTEND_URL`).
3. Get the legal text reviewed. The current copy is a placeholder.

Payments, milestones, co-founder matching, video calls and event check-in are **future scope** in the blueprint, so they are not built as working features.

## Credits

Code structure and patterns follow [shadcn-ui/taxonomy](https://github.com/shadcn-ui/taxonomy) (MIT). See `THIRD_PARTY_NOTICES.md`. The design and CSS are LinkCraft's own.
