# GK Nexus Store

An e-commerce site with a **storefront** (shoppers) and an **admin dashboard**, structured the
same way as DocuHealth v2.

## Stack

- **Vite 8** + **React 19** + **TypeScript** (strict)
- **TanStack Router**: file-based routes with guards in `beforeLoad` and Zod-validated search params
- **TanStack Query**: server state; every call goes through `request(schema, handler)` in `src/lib/api.ts`
- **Zod 4**: every response and form is validated
- **Zustand**: client state (session, cart, wishlist), persisted to localStorage
- **Tailwind CSS 4**: tokens and `type-*` text roles in `src/index.css`
- **Motion**: micro-animations · **Phosphor** icons · **Sonner** toasts · **Recharts** charts
- Fonts: **Bricolage Grotesque** (headings) + **Plus Jakarta Sans** (body), self-hosted via Fontsource

## Getting started

```bash
npm install
npm run dev
```

The mock backend runs in the browser (`src/mocks/db.ts`, stored in localStorage), so what the
admin changes (prices, stock, order status, settings) shows up in the store. Settings → Reset demo
data puts everything back.

**Sign in** at `/login`: any email and password work. An email that starts with `admin@` (or the
**Admin** demo button) opens the dashboard at `/admin`.

## Layout

```
src/
  routes/                 File-based routes: thin, they compose features
    __root.tsx            Outlet, toaster, 404
    _store.tsx            Storefront shell (announcement bar, header, footer, cart drawer)
    _store/               /, /shop, /products/$slug, /cart, /checkout, /account, /wishlist
    login.tsx             Sign in / create account
    admin/_dashboard.tsx  Admin shell (admins only)
    admin/_dashboard/     /admin, /admin/orders, /admin/products, /admin/customers, /admin/settings
  features/<name>/        Domain code: api/ (schemas, queries, mutations), components/, lib/
                          catalog, cart, checkout, orders, customers, landing, storefront, auth, admin
  components/
    ui/                   Design system primitives (button, input, overlay, segmented, …)
    dashboard/            Dashboard shell, stat cards, data table: driven by props
  lib/                    request(), query client, formatting, auth guards, cn()
  stores/                 Zustand stores (auth, cart, wishlist)
  mocks/                  Seed data + the in-browser database
```

To move to a real backend, swap the handlers in each feature's `api/` folder (and `src/lib/api.ts`)
for HTTP calls. Components don't change.

## Scripts

| Command             | Does                                     |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Dev server                               |
| `npm run build`     | Type-check + production build            |
| `npm run preview`   | Serve the production build               |
| `npm run typecheck` | `tsc -b`                                 |
