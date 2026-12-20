# ProductIQ

ProductIQ is a responsive, frontend-only product catalog dashboard. It retrieves
sample product data from [DummyJSON](https://dummyjson.com/) and lets users browse
products, inspect details and try a product-context Copilot interface.

> **AI scope:** Copilot is a demo, not a live AI integration. Its responses are
> generated locally using keyword matching and product fields; no model, API key
> or AI backend is connected.

## Features

- **Dashboard:** product count, category distribution, average price and rating,
  and top-rated products. The total comes from the API; the charts, categories,
  averages and top-rated list are calculated from the first 100 products.
- **Catalog:** search by title, brand or category; filter by category, stock and
  rating; sort by price, rating or name; and paginate the filtered results. The
  catalog currently fetches all products and performs these operations in the
  browser.
- **Categories:** open a category with its catalog filter applied.
- **Product details:** image gallery, discounted price, specifications, tags and
  reviews, with a link to the product's Copilot.
- **Copilot:** choose a product, ask questions or use suggested prompts, and
  clear the current conversation. Responses use the selected product's data.
- **Responsive layout:** sidebar navigation, product table on desktop and
  product cards on smaller screens.
- **Feedback states:** loading, empty and retryable error states for relevant
  data views.

### Current demo limitations

- Copilot has no model connection or persistent chat history. Conversations are
  held in component state and are lost when the page is remounted or reloaded.
- The dashboard aggregates only the first 100 products, not the entire catalog.
  The catalog's full-data fetch is convenient for a demo but may not scale.
- Some visible controls, including **Export catalog**, workspace search,
  notifications and settings buttons, are presentation-only. Mobile product
  cards do not currently expose pagination controls.
- Product and category data require access to the external DummyJSON API.

## Technology stack

| Area                  | Technology                                            |
| --------------------- | ----------------------------------------------------- |
| UI                    | React 19, TypeScript, Vite                            |
| Routing               | React Router                                          |
| Server state and HTTP | TanStack Query, Axios                                 |
| Styling and visuals   | CSS, Tailwind CSS Vite plugin, Lucide icons, Recharts |
| Testing               | Vitest, React Testing Library, jsdom, Playwright      |
| Linting               | Oxlint                                                |

## Setup

### Prerequisites

- Node.js `^20.19.0` or `>=22.12.0` and npm, as required by the installed Vite.
- Internet access for dependency installation and live catalog data.

### Install and run

From the project directory:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. No environment variables or API keys are
required for the current demo.

### Available commands

```bash
npm run dev       # Start the development server
npm run lint      # Run Oxlint
npm test          # Run Vitest unit and component tests
npm run build     # Type-check and create the production bundle in dist/
npm run preview   # Serve an existing production build locally
```

For browser tests, install Chromium once and run:

```bash
npx playwright install chromium
npm run test:e2e
```

Playwright starts a development server on port 5173 and intercepts the catalog
API with fixtures; these tests do not verify the live API or production bundle.
Run `npm run build` separately to check the production build.

## Architecture

```text
Browser
  |
  +-- App.tsx: QueryClientProvider + BrowserRouter
        |
        +-- routes/AppRoutes.tsx --> layout + pages
              |
              +-- hooks/useProducts.ts --> TanStack Query cache
              |                              |
              |                              +-- services/productService.ts
              |                                    |
              |                                    +-- Axios --> DummyJSON
              |
              +-- services/copilotService.ts --> local demo response rules
```

The dashboard and categories page also use TanStack Query directly with the
product service. Page components own interface state such as filters, selected
images and chat messages. The category filter is reflected in the URL. Query
data is cached with a 60-second stale time, one retry and no focus refetch by
default.

### Project structure

```text
src/
  components/common/   Shared loading, error and empty states
  components/layout/   Application shell, navigation and header
  hooks/               Product and category query hooks
  pages/               Dashboard, catalog, details, categories, Copilot, settings
  routes/              Route definitions
  services/            HTTP client, product API and local Copilot demo
  test/                Shared test setup and product fixtures
  types/               Product and chat types
  utils/               Formatting and pricing helpers
e2e/                   Playwright workflow tests
```

## Routes

| Route                   | Purpose                        |
| ----------------------- | ------------------------------ |
| `/`                     | Redirect to the dashboard      |
| `/dashboard`            | Catalog summary and charts     |
| `/products`             | Searchable, filterable catalog |
| `/products/:id`         | Product details and reviews    |
| `/products/:id/copilot` | Product-specific demo chat     |
| `/copilot`              | Product selection for Copilot  |
| `/categories`           | Category navigation            |
| `/settings`             | Demo workspace settings        |

Unmatched routes display a not-found page.

## Presentation

The [project presentation](./ProductIQ-Presentation.pptx) covers the design,
architecture, Copilot demo and development workflow.

## Deployment

The project is configured to deploy to Vercel using the GitHub Actions workflow
in [`.github/workflows/vercel.yml`](./.github/workflows/vercel.yml).

### Deploy manually with Vercel

1. Install and authenticate the Vercel CLI:

   ```bash
   npm install --global vercel@latest
   vercel login
   ```

2. From the project directory, link the repository to a Vercel project:

   ```bash
   vercel link
   ```

3. Build and deploy the production bundle:

   ```bash
   npm ci
   npm run lint
   npm test
   npm run build
   vercel --prod
   ```

In the Vercel project settings, use `dist` as the output directory and Vite as
the framework preset. The deployment does not require any application
environment variables.

### Deploy automatically with GitHub Actions

Create a Vercel project if it does not exist, then add these repository secrets
under **GitHub repository > Settings > Secrets and variables > Actions**:

| Secret              | Value                                                            |
| ------------------- | ---------------------------------------------------------------- |
| `VERCEL_TOKEN`      | A personal access token created from the Vercel account settings |
| `VERCEL_ORG_ID`     | The organization/team ID from the Vercel project settings        |
| `VERCEL_PROJECT_ID` | The project ID from the Vercel project settings                  |

Push a commit to the `master` branch or open the workflow in **Actions** and use
**Run workflow**. The workflow will:

1. Check out the repository.
2. Install Node.js and locked npm dependencies.
3. Run lint and unit/component tests.
4. Pull the Vercel production configuration.
5. Build the application.
6. Deploy the prebuilt output to Vercel production.
