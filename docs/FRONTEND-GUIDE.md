# LinkCraft Frontend Guide

Read this in 10 minutes. Then you know where everything is.

---

## 1. What the frontend is

- A Next.js (App Router) + React + TypeScript app. No Tailwind. Styles live in `app/globals.css`.
- It has a public site, auth pages, and five dashboards (member, freelancer, company, organizer, admin).
- It never talks to the database. It calls the NestJS backend through `/api/...`.

---

## 2. Folder map

All paths are inside `frontend/`.

| Folder | What it holds | Open it when |
| --- | --- | --- |
| `app/(marketing)` | Public pages: home, explore, events, freelancers, companies, about | You change a public page |
| `app/(auth)` | login, signup, reset, verify-email pages | You change an auth page |
| `app/dashboard` | One catch-all page for every dashboard view | Almost never |
| `components/ui` | Small parts: Button, Input, Badge, Select | You need a basic UI piece |
| `components/` (root) | Site parts: header, footer, cards, apply/save/report buttons, providers | You change a card or button |
| `components/listings` | Search + filter + "load more" lists | You change explore/freelancer/event lists |
| `components/forms` | Forms (react-hook-form + zod) | You change a form |
| `components/auth` | `AuthProvider`, `RequireAuth` | You change login state |
| `components/dashboard` | Dashboard shell, `LiveView`, `BlockRenderer`, tables, kanban, charts | You change how a dashboard looks |
| `lib/api` | `client.ts`, `server.ts`, `domain.ts`, `auth.ts` | You add or change an API call |
| `lib/dashboard-live` | One file per role: each view = `load` + `build` | You change dashboard data |
| `lib/adapters.ts` | API shape to display shape | A card shows wrong text |
| `lib/auth/session.ts` | Cookie check, safe `?next=` redirect | You change redirect rules |
| `lib/validations` | zod schemas for forms | You change form rules |
| `hooks` | `useApi`, `usePaged`, `use-toast`, search helpers | You need data loading in a client component |
| `config` | `dashboard.ts` (nav), `site.ts`, `marketing.ts`, `taxonomy.ts` | You change menus or category lists |
| `types` | `index.ts` (display types), `dashboard.ts` (Block types) | You add a type |
| `data/dashboard/helpers.ts` | Small helpers like `header(...)` | You build a dashboard view |
| `contracts` | Copy of the shared zod schemas and types | Never edit by hand (see section 9) |
| `middleware.ts` | Guards `/dashboard` | You change route protection |
| `next.config.mjs` | The `/api` rewrite | You change the backend address |

---

## 3. How a page gets data

There are two ways. Pick by one question: **does this page need the logged-in user?**

| Page type | Tool | Runs on | Cached |
| --- | --- | --- | --- |
| Public detail page | `serverGet` in `lib/api/server.ts` | Server | 60 seconds |
| List with filters, or anything for the signed-in user | `usePaged` / `useApi` | Browser | No |

### Server page (public)

Example: `app/(marketing)/opportunities/[id]/page.tsx`

```
URL /opportunities/123
→ page is an async server component
→ serverGet<ListingView>(`/listings/123`)
→ calls backend directly (API_ORIGIN) with no cookies
→ returns data, or null on 404 or error
→ page shows notFound() if null
→ adapter turns data into display shape
```

- `serverGet` never throws. Null means "show a 404".
- Good for SEO. No loading spinner.

### Client list (filters, load more)

Example: `components/listings/freelancer-list.tsx`

```
user types in search or ticks a filter
→ selection state changes
→ key = JSON.stringify(query) changes
→ usePaged starts again at page 1
→ api.profiles.freelancers({ ...query, page })
→ items appended on "Load more"
→ ListError / LoadMore / NoResults show the states
```

- `usePaged(fetchPage, key)` gives you: `items, total, loading, error, hasMore, loadMore, reload`.
- A slow old response never overwrites a newer one.
- `useApi(load, deps)` is the same idea for ONE value: gives `data, error, loading, reload`. The dashboard uses it.

---

## 4. How calls reach the backend

### The path

```
browser code
→ api.something() in lib/api/domain.ts
→ apiRequest() in lib/api/client.ts
→ fetch("/api/...")  (same origin as the site)
→ Next rewrite in next.config.mjs
→ API_ORIGIN/api/...  (default http://localhost:4000)
→ NestJS backend
```

Why the rewrite? The browser sees ONE origin. So cookies just work. No CORS pain.

### Files

| File | What it does | Open it when |
| --- | --- | --- |
| `lib/api/client.ts` | The one fetch wrapper. Refresh, errors, toasts | You change request behavior |
| `lib/api/domain.ts` | The `api` object: `api.listings`, `api.profiles`, `api.applications`, `api.engagement`... | You add an endpoint call |
| `lib/api/auth.ts` | `authApi`: signIn, signOut, me, etc. | You change auth calls |
| `lib/api/server.ts` | `serverGet` for server components | You add a public server fetch |

### Cookies

- Names come from `AUTH_COOKIES` in contracts: `lc_access`, `lc_refresh`, `lc_session`.
- The backend sets them. The browser sends them on its own.
- `lc_session` is a plain flag the JS can read. It only means "maybe logged in".

### Silent token refresh

```
request with auth: true
→ backend says 401 (access cookie expired)
→ client calls POST /auth/refresh (one call, shared by all failing requests)
→ refresh ok? repeat the original request once
→ still 401? call the unauthorized handler → user is logged out in state
```

### Errors

- Every failure becomes an `ApiError` with `message`, `status`, `fieldErrors`.
- Status `0` = network down. 5xx and 429 = shown as a toast automatically (once per 3 seconds).
- Use `errorMessage(e)` to show text. Use `isReportedGlobally(e)` to skip a second toast.
- Pass `silent: true` for background polling so it never nags the user.
- The backend reply is `{ success, data }`. The client returns just `data`.

---

## 5. Login state

```
app/layout.tsx
→ <AuthProvider> wraps the whole app
→ on load: no lc_session cookie? status = unauthenticated
→ cookie exists? call /me → status = authenticated + user
```

| Piece | Job |
| --- | --- |
| `components/auth/auth-provider.tsx` | Holds `user`, `status`, `signIn`, `signOut`. Use `useAuth()` |
| `middleware.ts` | Runs on `/dashboard/*`. No access/session cookie → redirect to `/login?next=...` |
| `components/auth/require-auth.tsx` | Inside the dashboard layout. Wrong role → sends you to your own role's dashboard |
| `lib/auth/session.ts` | `hasSessionCookie`, `safeNextPath`, `withNext` (blocks open redirects) |
| `components/gate-provider.tsx` | "Log in to continue" popup for protected buttons. `useGate().requireAuth(msg)` |

Two guards, two reasons:
- Middleware is fast. It only checks that a cookie exists.
- `RequireAuth` knows the real user and role.

`signOut` does a full page reload on purpose. It wipes all old user data from memory.

---

## 6. EngagementProvider and the buttons

Problem: a list has 50 cards. Each card needs "Applied" or "Saved". 50 requests would be slow.

Fix: ONE request.

```
user becomes authenticated
→ EngagementProvider calls api.engagement.keys() once
→ stores two Sets: applied keys, saved keys
→ every card asks useEngagement().isApplied(key) / isSaved(type, id)
```

| Component | What it does |
| --- | --- |
| `engagement-provider.tsx` | The two Sets. `markApplied`, `toggleSave` |
| `apply-button.tsx` | Signed out → login gate. Else opens a small form → sends application → `markApplied` |
| `save-button.tsx` | Heart toggle. Uses `toggleSave` |
| `report-button.tsx` | Opens a short form. Reports go to the admin queue |

Keys:
- Applied key = listing id, or `eventId:roleId` for event staff roles.
- Saved key = `type:id`.

Save is optimistic: the heart flips at once. If the server says no, it flips back.

---

## 7. The dashboard

### The big idea

A dashboard page is NOT a hand-built React page. It is a list of **blocks** (plain objects). One renderer turns them into UI.

```
URL /dashboard/company/applications
→ app/dashboard/[role]/[[...view]]/page.tsx  (checks role + view exist in nav)
→ DashboardFrame (sidebar, header) from config/dashboard.ts
→ LiveView (client)
→ liveViews[role][view]  (registry)
→ view.load()   → API data (through useApi)
→ view.build(data, ctx) → Block[]
→ BlockRenderer → UI components
```

### Files

| File | What it does | Open it when |
| --- | --- | --- |
| `config/dashboard.ts` | Nav list per role (`view`, `title`, `icon`), notifications. First nav item is the index page | You add or rename a menu item |
| `types/dashboard.ts` | `Block` types, `ActionDef`, `FieldDef`, table cells | You add a new block type |
| `lib/dashboard-live/index.ts` | Registry: role → view name → definition | You register a new role's views |
| `lib/dashboard-live/<role>.ts` | `memberViews`, `companyViews`, etc. | You change a view's data or layout |
| `lib/dashboard-live/common.ts` | `live()`, `comingSoon()`, `act()`, date formatters, table/kanban helpers | You need a shared helper |
| `components/dashboard/live-view.tsx` | Loads data, shows loading / error / role warning | You change loading or error UI |
| `components/dashboard/block-renderer.tsx` | `switch` on `block.type` | You add or change a block's look |
| `data/dashboard/helpers.ts` | `header(title, description)`, `spacer` | You need a page header |

### A view = load + build

```ts
export const settings = live({
  load: async () => null,                 // get data (API call)
  build: (data, ctx): Block[] => [        // turn data into blocks
    header("Settings"),
    { type: "text", text: "Hello " + ctx.user.name },
  ],
})
```

- `load` gets data. Return `null` if you need none.
- `build` is pure. It gets `data` and `ctx` (`ctx.user`, `ctx.reload`) and returns blocks.
- `act(label, ctx, run, options)` makes a button that calls the API, then reloads the view and shows a toast.
- `comingSoon("Title")` makes a placeholder view.
- Unknown view names have no definition, so `LiveView` shows nothing. Always register what you put in the nav.

### Block types (the menu)

| Block `type` | Shows |
| --- | --- |
| `header` | Page title, description, optional button |
| `stats` | Row of number tiles |
| `note`, `caption`, `text` | Messages and plain text (`text` can have action buttons) |
| `spacer` | Blank gap |
| `grid`, `panel` | Layout: columns, and a titled box with children |
| `rows`, `lines` | Simple lists |
| `table` | Data table (cells can be text, progress, or actions) |
| `cards` | Card grid |
| `kanban` | Board with columns |
| `bars`, `progress`, `checklist` | Charts and progress |
| `portfolio` | Portfolio items |
| `legend` | Status key |
| `chat`, `messages` | Chat panel, live messages |
| `toggles` | On/off settings |
| `form` | Config form with fields |
| `change-password` | Password form |
| `empty` | Empty state |

Exact fields for each are in `types/dashboard.ts`. TypeScript tells you if you miss one.

### How to add a new dashboard page (steps)

Example: a "Reports" page for the `company` role.

1. **Nav.** In `config/dashboard.ts`, add to `company.nav`:
   `{ view: "reports", title: "Reports", icon: "chart" }`
   (icon must be a name from `components/icons.tsx`).
2. **API call (if needed).** Add to `lib/api/domain.ts` under a group in `api`.
3. **View.** In `lib/dashboard-live/company.ts`, write:
   ```ts
   const reports = live({
     load: () => api.something.list(),
     build: (items, ctx): Block[] => [header("Reports"), /* blocks */],
   })
   ```
   Tip: type `load` result so `build` gets typed data.
4. **Register.** Add `reports` to the `companyViews` object in the same file. The key must equal the nav `view`.
5. **Run** `npm run typecheck`. Open `/dashboard/company/reports`.

The page route, sidebar, and metadata come from the nav for free. You write no new route file.

Need a new kind of block? Add it to the `Block` union in `types/dashboard.ts`, then add a `case` in `block-renderer.tsx`. TypeScript flags the missing case.

---

## 8. Adapters and display types

Problem: the API returns `ListingView` with `l.org.name`, `l.deadline`, `l.mode = "remote"`. Cards want `org`, `status: "Closing soon"`, `mode: "Remote"`.

Fix: an adapter in the middle.

```
API (contracts types: ListingView, EventView, ProfileView)
→ lib/adapters.ts (toOpportunity, toEventItem, toFreelancer, trustLabel)
→ display types in types/index.ts (Opportunity, EventItem, Freelancer)
→ cards and rows
```

- Components know only the display types. They do not know the API shape.
- If the API changes, you fix one adapter, not ten cards.
- Text rules like "Closing soon" or "Waitlist" live here.
- Business rules (who may do what) stay in the backend.

---

## 9. Run, check, build

Run these inside `frontend/`.

| Goal | Command |
| --- | --- |
| Install | `npm install` (also builds contracts) |
| Dev server | `npm run dev` (needs backend on `API_ORIGIN`) |
| Typecheck | `npm run typecheck` |
| Lint | `npm run lint` |
| Format check | `npm run format:check` |
| Production build | `npm run build` |
| Start built app | `npm start` |
| Rebuild contracts | `npm run build:contracts` |

Setup:
- No env file is needed. `API_ORIGIN` defaults to `http://localhost:4000`; set it in the shell only if the backend runs elsewhere.
- Start the backend first.
- Do NOT run `build` while `dev` is running. Both write to `.next`.

### The contracts copy step

- `@linkcraft/contracts` = shared zod schemas, DTOs, `ApiResponse`, `AUTH_COOKIES`.
- The **backend** folder is the source of truth.
- `frontend/contracts` is a copy.

When the backend contracts change:

```
1. copy backend/contracts → frontend/contracts
2. cd frontend && npm run build:contracts
3. npm run typecheck
```

If types look old or an import is missing, you probably skipped this step.

---

## 10. Where do I change X?

| I want to... | Go to |
| --- | --- |
| Change a public page's text or layout | `app/(marketing)/<page>/page.tsx` |
| Change the header or footer links | `config/marketing.ts`, `components/site-header.tsx`, `site-footer.tsx` |
| Change category / city / availability lists | `config/taxonomy.ts` |
| Change what a listing card shows | `components/opportunity-card.tsx` and `lib/adapters.ts` |
| Change a filter on explore / freelancers / events | `components/listings/*-list.tsx` |
| Add a new backend call | `lib/api/domain.ts` |
| Change retry, refresh, or error toast | `lib/api/client.ts` |
| Change the backend address | `API_ORIGIN` (shell variable, default in `next.config.mjs`) |
| Change login or signup form | `components/forms/*`, `lib/validations/auth.ts` |
| Change who can open `/dashboard` | `middleware.ts`, `components/auth/require-auth.tsx` |
| Add a dashboard menu item | `config/dashboard.ts` + view in `lib/dashboard-live/<role>.ts` |
| Change what a dashboard page shows | `lib/dashboard-live/<role>.ts` |
| Add a new dashboard block type | `types/dashboard.ts` + `components/dashboard/block-renderer.tsx` |
| Change a status badge colour | `lib/dashboard.ts` (`statusVariant`) |
| Change apply / save / report behavior | `components/apply-button.tsx`, `save-button.tsx`, `report-button.tsx`, `engagement-provider.tsx` |
| Change the "log in to continue" popup | `components/gate-provider.tsx` |
| Change colours, spacing, fonts | `app/globals.css` |
| Show a toast | `toast("message")` from `hooks/use-toast.ts` |
| Update shared types after a backend change | Contracts copy step (section 9) |

---

## Rules to remember

- Server components by default. Add `"use client"` only for state and events.
- Use classes from `globals.css`. No inline styles.
- No `any`. Type your props.
- Backend owns business rules. Frontend only shows results.
