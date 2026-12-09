# Wild Rift Items

Mobile-first, static Wild Rift item encyclopedia built with ReactJS.

## Run

```bash
npm install --prefix apps/web
npm run dev
```

The frontend runs on `http://localhost:5173`. Item data is committed as static JSON under `apps/web/public/data/`; no API server or database is required during the frontend build or at runtime.

## Commands

Run these commands from the project root:

```bash
# Start the development server
npm run dev

# Check TypeScript and create the production build from committed static data
npm run build

# Check source code quality
npm run lint

# Format source code with Prettier
npm run format

# Verify formatting without changing files
npm run format:check

# Build the static catalog and run SEO/data E2E tests
npm run test:e2e
```

The production output is generated in `apps/web/dist/`. Vite minifies JavaScript and CSS during the production build; Prettier is only used to format source code.

## Data

The build source of truth is the committed static catalog under `apps/web/public/data/`:

- `items-index.json` contains the list used by search and lazy loading.
- `items/<slug>.json` contains the detail for each item.

The build copies this data into `apps/web/dist/data/` and prerenders SEO pages from it. The SQLite database is not read during the build.

## Features

- Search by Vietnamese/English item name or effect.
- Filter by category and item tier.
- Responsive mobile-first card grid.
- Infinite scroll lazy loading loads the next batch as the user approaches the bottom.
- Clicking an item opens a detail drawer without changing the page or route.
- Detail drawer shows stats, effects, image, components, and upgrade targets.
- Stats are rendered as separate rows with recognizable stat icons, and costs use a coin icon.
- Static JSON catalog committed under `apps/web/public/data/`.
