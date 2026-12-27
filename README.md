# House of Colors storefront

Next.js 16 and React 19 front end for House of Colors.

## Run it

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/app` | Pages |
| `src/components` | Shared UI, header and footer, product, commerce and content components |
| `src/components/ui/icons.tsx` | Icon set |
| `src/lib/catalog.ts` | Products, collections and categories |
| `src/lib/stories.ts` | Story articles |
| `src/lib/store-config.ts` | **Placeholder** delivery fees, delivery times, returns window and size chart |
| `src/lib/store.ts` | Bag, favourites, account and orders, saved in the browser |
| `src/lib/api.ts` | Backend client |

## Preview limits

There is no backend yet. Orders, accounts and favourites stay in the shopper's browser, no payment is taken, and forms say they are not connected.

## Admin

`/admin` covers orders, products, colour requests, customers, collections, stories, discounts and settings, with a sales overview.

- **The sign-in screen is a design preview and protects nothing.** Add real sign-in, checked on a server, before connecting real data.
- Sample orders, customers and stock are invented and labelled in the admin. Hide them from the yellow bar or in Settings. Test orders placed in the store appear alongside them.
- Changes are kept in the current browser: uploaded product photos in IndexedDB, everything else in localStorage. They do not reach the store, which reads `src/lib/catalog.ts` and `src/lib/store-config.ts`.
- To connect a backend, replace the hooks and actions in `src/lib/admin/data.ts` and `src/lib/admin/photos.ts`. The pages only use what those files export.

## Settings

- `NEXT_PUBLIC_API_URL`: backend address. Setting it makes the newsletter, contact and colour request forms send to it.
- `NEXT_PUBLIC_SITE_URL`: public address, used in the sitemap and share images.

## Before launch

Replace the values in `store-config.ts`, the preview text on the privacy and terms pages, and the preview notices in checkout and account.
