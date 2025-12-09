# Ledgerly — Social Expense Manager

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mutkarsh/ledgerly-social-expense-manager)

## Description

Ledgerly is a production-grade Splitwise-style expense tracker built on the Cloudflare Workers + Durable Object template. It enables groups to create shared expenses, split by equal/share/percentage/exact amounts, import history from CSV (dynamic user columns), view dashboards and charts, run settlement flows, and export ledger history. The system uses the template's Durable Object storage as the authoritative database (entities: users, groups, group_members, expenses, expense_participants, settlements). The frontend is React + ShadCN UI + Tailwind with an emphasis on visual polish, smooth micro-interactions, and responsive, mobile-first design. The backend is the template Hono worker routes + Entities pattern (worker/entities.ts + worker/user-routes.ts). CSV import is handled client-side for parsing (PapaParse) with server endpoints to persist created expenses and participants. Recharts drives analytics charts.

A visually-polished Splitwise-style app that manages groups, expenses, splits, CSV import/export, balances and settlements — built on Cloudflare Workers + Durable Objects and ShadCN UI.

## Key Features

- **User & Group Management**: Registration, login, group creation, member invitations, and permissions.
- **Expense Management**: Add/edit expenses with details like date, description, category, total cost, payers, and split methods (equal, percentage, shares, exact).
- **Splitting Logic**: Automatic calculations for per-person contributions and net balances.
- **CSV Import/Export**: Dynamic CSV parsing with column mapping, import previews, and exports for reports.
- **Balances & Settlements**: Running balances, settlement recommendations, and payment recording.
- **Dashboard & Analytics**: Net balances, charts (monthly spend, categories), top spenders, and recent expenses.
- **Responsive UI**: Mobile-first design with smooth animations and intuitive navigation.
- **Data Persistence**: Cloudflare Durable Objects for reliable, edge-deployed storage.

## Technology Stack

- **Frontend**: React 18, React Router 6, TypeScript, Tailwind CSS v3, ShadCN UI, Lucide React (icons), Framer Motion (animations), @tanstack/react-query (data fetching), Recharts (charts), PapaParse (CSV parsing).
- **Backend**: Hono (routing), Cloudflare Workers, Durable Objects (storage via custom Entities pattern).
- **Utilities**: Date-fns (dates), Zod (validation), Zustand (state management), Sonner (toasts).
- **Build Tools**: Vite (bundler), Bun (package manager), Wrangler (Cloudflare deployment).
- **Styling**: CSS variables for theming, dark mode support.

## Quick Start

### Prerequisites

- Node.js 18+ (or Bun 1.0+ recommended for faster installs).
- Cloudflare account and Wrangler CLI installed (`npm install -g wrangler` or `bun add -g wrangler`).
- For development: Bun installed (https://bun.sh/).

### Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd ledgerly
   ```

2. Install dependencies using Bun:
   ```
   bun install
   ```

3. Generate TypeScript types for Cloudflare bindings:
   ```
   bun run cf-typegen
   ```

## Usage

### Development Server

Start the local development server:

```
bun run dev
```

The app will be available at `http://localhost:3000`. The worker API endpoints are accessible at `/api/*`.

### Building for Production

Build the frontend assets:

```
bun run build
```

This generates optimized files in the `dist` directory.

### Testing API Endpoints

The app includes seeded mock data for users and chats (extendable for expenses/groups). Use tools like curl or Postman to test:

- List users: `GET /api/users`
- Create user: `POST /api/users` with JSON `{ "name": "John Doe" }`

For expense tracking, extend the entities in `worker/entities.ts` and routes in `worker/user-routes.ts`.

### Key Pages and Flows

- **Homepage**: Landing with hero, features, and CTAs.
- **Dashboard**: Group selector, balances, charts, and recent expenses.
- **Group Detail**: Tabs for members, expenses, balances, reports, and CSV import.
- **Add Expense**: Multi-step form for details, payers, and splits.
- **CSV Import**: Upload, preview, map columns, and commit.

Mock authentication is used initially; extend with JWT in later phases.

## Development Instructions

### Project Structure

- `src/`: React frontend (pages, components, hooks, lib).
- `worker/`: Hono backend routes, entities, and core utilities (DO NOT modify `core-utils.ts` or `index.ts`).
- `shared/`: Shared types and mock data.
- `tailwind.config.js`: Custom themes, animations, and gradients.

### Adding Features

1. **Frontend Components**: Use ShadCN UI primitives (e.g., `import { Button } from '@/components/ui/button'`). Wrap pages in the root layout for consistent gutters: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` with `py-8 md:py-10 lg:py-12`.

2. **Backend Entities**: Extend `IndexedEntity` in `worker/entities.ts` for new models (e.g., `GroupEntity`, `ExpenseEntity`). Seed data via `static seedData`.

3. **API Routes**: Add endpoints in `worker/user-routes.ts` using helpers like `ok(c, data)` and entity methods (e.g., `await GroupEntity.create(c.env, groupData)`).

4. **Data Fetching**: Use `api` helper from `@/lib/api-client.ts` or React Query for caching.

5. **CSV Import**: Parse client-side with PapaParse, then POST batched data to `/api/groups/:id/import`.

6. **Linting and Formatting**: Run `bun run lint` for ESLint checks.

Avoid modifying forbidden files (e.g., `wrangler.jsonc`, `worker/index.ts`). Follow React infinite loop prevention rules in the codebase.

### Environment Variables

No custom env vars needed initially. Cloudflare bindings are pre-configured.

## Deployment

Deploy to Cloudflare Workers for global edge execution:

1. Login to Cloudflare:
   ```
   wrangler login
   ```

2. Publish the worker and assets:
   ```
   bun run deploy
   ```

3. Access the deployed app at your Workers subdomain (e.g., `https://ledgerly-kdkonsypm-gtfng7qg4lx.your-account.workers.dev`).

For custom domains, update in the Cloudflare dashboard. The Durable Object handles state across edge locations.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mutkarsh/ledgerly-social-expense-manager)

## Contributing

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/amazing-feature`).
3. Commit changes (`git commit -m 'Add some amazing feature'`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For issues, open a GitHub issue. For Cloudflare-specific help, refer to the [Workers documentation](https://developers.cloudflare.com/workers/).