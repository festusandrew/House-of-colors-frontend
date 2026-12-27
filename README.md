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

There is no backend yet. Orders, accounts and favourites stay in the shopper's browser, no payment is taken, and forms say they are not connected. `/admin` has no sign-in, so add one before it shows real data.

## Settings

- `NEXT_PUBLIC_API_URL`: backend address. Setting it makes the newsletter and contact forms send to `/newsletter` and `/contact`.
- `NEXT_PUBLIC_SITE_URL`: public address, used in the sitemap and share images.

## Before launch

Replace the values in `store-config.ts`, the preview text on the privacy and terms pages, and the preview notices in checkout and account.
