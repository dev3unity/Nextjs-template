# Next.js Drizzle Template

A production-ready Next.js 16 starter with a curated, opinionated stack. Clone it, set your env vars, and start building features — no configuration bikeshedding required.

---

## Stack

| Layer | Library | Version |
|---|---|---|
| Framework | Next.js (App Router) | 16 |
| UI | React | 19 |
| Styling | Tailwind CSS | v4 |
| Components | shadcn/ui + Radix UI | latest |
| Linter / Formatter | Biome | 2 |
| Server state | TanStack React Query | 5 |
| Client state | Zustand | 5 |
| Auth | better-auth | 1 |
| ORM | Drizzle ORM | 0.45 |
| Database | PostgreSQL (via `postgres`) | — |
| HTTP client | axios | 1 |
| Toast notifications | sonner | 2 |
| Forms | react-hook-form + zod | — |
| Logging | pino + pino-pretty | — |
| Runtime | Bun | — |
| Pre-commit | Husky + lint-staged | — |

---

## Getting Started

### 1. Clone and install

```bash
git clone <your-repo-url>
cd Nextjs-template
bun install
```

### 2. Set environment variables

Create a `.env.local` file at the project root:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/mydb
NEXT_PUBLIC_API_URL=http://localhost:3000/api
BETTER_AUTH_SECRET=your-secret-here
```

All three are required — TypeScript will error if any are missing (see `env.d.ts`).

### 3. Set up the database

```bash
bun db:push        # push schema directly (development)
# or
bun db:generate    # generate SQL migration files
bun db:migrate     # run migrations
```

### 4. Start the dev server

```bash
bun dev
```

Runs on `http://localhost:3000` with Turbopack.

---

## Commands

```bash
bun dev          # Start dev server (Turbopack)
bun build        # Production build
bun start        # Start production server
bun lint         # Biome lint
bun lint:fix     # Biome lint with auto-fix
bun format       # Biome format (all .ts/.tsx files)
bun typecheck    # TypeScript type check (no emit)

bun db:generate  # Generate Drizzle migration files
bun db:migrate   # Run migrations
bun db:push      # Push schema directly (skips migration files)
bun db:studio    # Open Drizzle Studio (database GUI)
```

---

## Project Structure

```
.
├── app/                        # Next.js App Router
│   ├── layout.tsx              # Root layout — mounts Providers + Toaster
│   ├── page.tsx                # Home page (80-line max, layout/composition only)
│   ├── globals.css             # Tailwind entry: @import "tailwindcss"
│   └── favicon.ico
│
├── components/                 # Shared components (used in 2+ routes)
│   ├── ui/                     # shadcn/ui primitives (auto-generated)
│   │   └── button.tsx
│   └── theme-provider.tsx
│
├── providers/                  # React context providers
│   ├── index.tsx               # Root <Providers> wrapper
│   └── QueryProvider.tsx       # TanStack React Query
│
├── store/                      # Zustand state slices
│   └── ui.ts                   # Sidebar open/close state
│
├── hooks/                      # Shared custom hooks
│
├── lib/                        # Utilities and singletons
│   ├── api.ts                  # axios instance (client-side HTTP)
│   ├── auth.ts                 # better-auth server instance
│   ├── auth-client.ts          # better-auth React client
│   ├── logger.ts               # pino logger
│   └── utils.ts                # cn() and other helpers
│
├── db/                         # Database layer
│   ├── schema.ts               # Drizzle schema definitions
│   └── migrate.ts              # Migration runner script
│
├── types/                      # Shared TypeScript types (no line limit)
│
├── public/                     # Static assets
│
├── drizzle/                    # Auto-generated migration files (do not edit)
│
├── biome.json                  # Linter + formatter config
├── drizzle.config.ts           # Drizzle Kit config
├── next.config.mjs
├── postcss.config.mjs
├── tsconfig.json
├── env.d.ts                    # Typed process.env
└── package.json
```

### Adding a new route

Route-specific components live in a `_components/` folder colocated with the route. Only promote a component to root `components/` when it is used in **2 or more** routes.

```
app/
  dashboard/
    page.tsx                    # ≤ 80 lines, layout/composition only
    layout.tsx
    _components/
      StatsCard.tsx             # flat file — no subcomponents
      RevenueChart.tsx          # flat file — no subcomponents
      OrderTable/               # folder — has subcomponents
        OrderTable.tsx
        _components/
          OrderRow.tsx
          OrderFilters.tsx
          OrderTab/             # nested folder — has its own subcomponent
            OrderTab.tsx
            OrderTabItem.tsx
```

**Nesting rule (apply at every level):**

| Subcomponent count | Structure |
|---|---|
| 0 | flat `.tsx` file |
| 1 | folder with two files, no `_components/` |
| 2+ | folder + `_components/` inside |

---

## Adding shadcn/ui Components

```bash
bunx shadcn@latest add <component-name>

# Examples
bunx shadcn@latest add dialog
bunx shadcn@latest add form
bunx shadcn@latest add table
```

Components land in `components/ui/`. Never import from a barrel — always import from the specific file:

```ts
// ❌ Wrong
import { Button, Card } from "@/components/ui";

// ✅ Correct
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
```

---

## Key Architectural Decisions

### Styling — Tailwind CSS v4

No `tailwind.config.*` file. `app/globals.css` is the single entry point using `@import "tailwindcss"`. Design tokens are CSS custom properties in `:root` / `.dark`.

### HTTP — axios via `lib/api.ts`

The `api` instance is pre-configured with `baseURL` and `withCredentials`. It normalises error shapes so every `onError` handler receives `{ message: string }`.

```ts
// lib/api.ts exports
import api from "@/lib/api";
import type { ApiResponse, PaginatedResult } from "@/lib/api";
```

- Use `api` in Client Components and hooks only.
- Server Components use native `fetch` directly — never import `api` in a Server Component.

### Auth — better-auth

| Import | Used in |
|---|---|
| `lib/auth.ts` → `auth` | Server (route handlers, middleware) |
| `lib/auth-client.ts` → `authClient` | Client Components |

### State — Zustand slices

One file per domain slice in `store/`. Do **not** create a single `store/app.ts`.

```ts
// store/user.ts — example slice
import { create } from "zustand";

type UserState = { ... };
type UserActions = { ... };

export const useUserStore = create<UserState & UserActions>()((set) => ({ ... }));
```

### Forms

Always: **shadcn Form + react-hook-form + zod + zodResolver**. No exceptions.

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
```

### Dialogs

Use `useRef` + `forwardRef` + `useImperativeHandle`. Never a `useState` boolean in the parent.

### Logging — pino

```ts
import { logger } from "@/lib/logger";

logger.info({ userId }, "User signed in");
logger.error({ err }, "Failed to send email");
```

Pretty-prints in development, outputs JSON in production.

---

## Coding Rules

These rules are enforced on every file. Biome catches most of them at commit time via Husky.

### Functions

```ts
// ❌ Named function export
export default function MyComponent() {}

// ✅ Arrow function
const MyComponent = () => {};
export default MyComponent;
```

### Types

```ts
// ❌ interface
interface User { id: string }

// ✅ type
type User = { id: string }
```

- No `any` — use `unknown` or `never` when the type is genuinely unknown.
- No non-null assertion (`!`) except in config files.

### Imports — no barrel files

```ts
// ❌
import { Button, Card } from "@/components/ui";

// ✅
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
```

### Hooks — `"use client"` placement

The `"use client"` directive goes on the **calling component**, not the hook file.

### Hook return shapes

```ts
// Mutation hook → tuple
const [createUser, { isPending }] = useCreateUser();

// Query hook → object
const { data, isPending } = useGetUsers();
```

### Error handling in hooks

```ts
onError: (error: { message?: string }) =>
  toast.error(error?.message ?? "Something went wrong"),
```

### File header

Every `.ts` / `.tsx` file must have its path as the first line:

```ts
// app/dashboard/page.tsx
```

### File length limits

| Location | Max lines | Notes |
|---|---|---|
| `app/` pages | 80 | layout and composition only, no business logic |
| `components/` | 150 | split into subcomponents if exceeded |
| `hooks/` | 100 | extract helpers if exceeded |
| `lib/` / `utils/` | 80 | per file |
| Server actions / route handlers | 60 | |
| `types/` | no limit | data definitions only |

Split files **before** you exceed the limit, not after.

---

## Naming Conventions

| Location | Convention | Example |
|---|---|---|
| `app/` route folders | kebab-case | `app/user-profile/` |
| Component files | PascalCase | `OrderTable.tsx`, `StatsCard.tsx` |
| `_components/` folders | PascalCase | `_components/OrderTable/` |
| Hook files | camelCase | `useOrderFilters.ts` |
| `lib/` / `utils/` files | kebab-case | `lib/format-date.ts` |
| `types/` files | kebab-case | `types/order.ts` |
| Zustand store slices | kebab-case | `store/ui.ts`, `store/user.ts` |

---

## Database — Drizzle ORM

Define all tables in `db/schema.ts`. Drizzle Kit reads `drizzle.config.ts` which pulls `DATABASE_URL` from `.env.local`.

```ts
// db/schema.ts
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

```bash
bun db:generate   # creates SQL files in drizzle/
bun db:migrate    # applies them
bun db:studio     # opens GUI at localhost:4983
```

---

## Path Alias

`@/` maps to the repository root in all imports.

```ts
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/store/ui";
```

---

## Biome Configuration Highlights

- **Indent:** 2 spaces
- **Line width:** 100 characters
- **Quotes:** double
- **Trailing commas:** ES5
- **Import organisation:** automatic (on save)
- **Unused imports / variables:** error
- **`any`:** warning
- **`console.log`:** warning (`.warn` and `.error` are allowed)
- **Non-null assertion (`!`):** warning (off in config files)

---

## Pre-commit Hook

Husky runs lint-staged on every commit. Staged `.ts` / `.tsx` files go through:

1. `biome lint --fix --unsafe` — auto-fixes lint issues
2. `biome format --write` — formats the file

The commit is blocked if lint errors remain after auto-fix. Fix them before committing.

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL for the axios `api` instance |
| `BETTER_AUTH_SECRET` | Yes | Secret key for better-auth session signing |

---

## Providers Tree

```
<RootLayout>
  <Providers>                  ← providers/index.tsx
    <QueryProvider>            ← TanStack React Query
      <ThemeProvider>          ← next-themes (light / dark)
        {children}
      </ThemeProvider>
    </QueryProvider>
  </Providers>
  <Toaster />                  ← sonner toast container
</RootLayout>
```

---

## License

MIT
