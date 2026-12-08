# Wild Rift Items

Mobile-first, static Wild Rift item encyclopedia built with ReactJS.

## Run

```bash
npm install --prefix apps/web
npm run dev
```

The frontend runs on `http://localhost:5173`. Item data is exported from the canonical SQLite database into static JSON during the frontend build; no API server is required at runtime.

## Commands

Run these commands from the project root:

```bash
# Start the development server
npm run dev

# Check TypeScript, export static data, and create the production build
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

The canonical database is `data/wildrift_items.sqlite3`. The build scripts export it to static JSON files under `apps/web/public/data/`; these generated files are not required to be committed because they are recreated during `npm run build`.

## Features

- Search by Vietnamese/English item name or effect.
- Filter by category and item tier.
- Responsive mobile-first card grid.
- Infinite scroll lazy loading loads the next batch as the user approaches the bottom.
- Clicking an item opens a detail drawer without changing the page or route.
- Detail drawer shows stats, effects, image, components, and upgrade targets.
- Stats are rendered as separate rows with recognizable stat icons, and costs use a coin icon.
- Static JSON catalog generated from `data/wildrift_items.sqlite3`.
