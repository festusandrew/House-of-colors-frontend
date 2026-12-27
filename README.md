# House of Colors website

The shop and the staff admin for House of Colors. Next.js 16 and React 19. Products, prices, orders and accounts come from the [backend](https://github.com/festusandrew/House-of-colors-backend).

## Run it

Start the backend first, in its own folder and terminal:

```bash
pnpm install
pnpm dev
```

Then the website, in this folder:

```bash
pnpm install
pnpm dev
```

- Shop: http://localhost:3000
- Admin: http://localhost:3000/admin. Make the first owner account by running `pnpm staff:create` in the backend.

No settings are needed when both run on one computer. `pnpm build` also needs the backend running, because it reads the products while it builds.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/app/(store)` | Shop pages |
| `src/app/admin` | Admin pages. Those in `(panel)` need a staff sign-in |
| `src/components` | Shared UI, header and footer, product, checkout, content and admin components |
| `src/components/ui/icons.tsx` | Icon set |
| `src/lib/api.ts` | Calls to the backend from the browser |
| `src/lib/shop.ts` | What the server reads for shop pages, kept for about a minute |
| `src/lib/store.ts` | Bag, favourites, account and orders |
| `src/lib/admin/data.ts` | Everything the admin loads and saves |
| `src/lib/store-config.ts` | Size chart, states and wording for delivery options |

## Good to know

- **Changes made in the admin reach the shop within about a minute.** The bag and checkout always use the current price and stock.
- The backend sets every price and checks every permission. The website only hides what a staff member can't use.
- The bag, and a guest's favourites, stay in the shopper's browser. Favourites move to the account at sign-in.
- Delivery fees, bank details, the returns window and the order limit are in Admin → Settings.

## Settings

Copy `.env.example` to `.env.local` to change any.

| Name | What it is |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend address that browsers use, ending in `/api` |
| `API_URL` | Optional. A private backend address for the website's own server |
| `MEDIA_URL` | Optional. Where uploaded photos are served from, when that isn't the backend |
| `NEXT_PUBLIC_SITE_URL` | Public address, used in the sitemap and share images |

These are read when the website is built, so build again after changing one.

## Before launch

- Have a lawyer check the privacy and terms pages. They are drafts.
- Check the size chart in `src/lib/store-config.ts`.
- Fill in the bank details, delivery fees and support email in Admin → Settings.
- Set stock for every product. A size with no stock number can always be bought.
