# CLAUDE.md

This file provides guidance to Claude Code when working in this repository.

## Commands

```bash
bun dev          # Start dev server with Turbopack
bun build        # Production build
bun lint         # Biome lint
bun format       # Biome format (all .ts/.tsx files)
bun typecheck    # TypeScript type check (no emit)
bun db:generate  # Drizzle generate migrations
bun db:migrate   # Run migrations
bun db:push      # Push schema directly
bun db:studio    # Open Drizzle Studio
```

## Adding shadcn/ui components

```bash
bunx shadcn@latest add <component-name>
```

Components land in `components/ui/`. Config in `components.json` uses `neutral` base color, CSS variables, and `lucide` icons.

## Architecture

**Next.js 16 + React 19** App Router. Stack:

- **Tailwind CSS v4** — `app/globals.css` is the entry point (`@import "tailwindcss"`). No `tailwind.config.*` file. CSS custom properties in `:root`/`.dark` drive design tokens.
- **shadcn/ui** — primitives in `components/ui/`.
- **Biome** — linter + formatter (replaces ESLint + Prettier). Config in `biome.json`.
- **Husky + lint-staged** — pre-commit runs `biome lint --fix --unsafe` + `biome format --write` on staged `.ts/.tsx` files.
- **TanStack React Query** — server state via `providers/QueryProvider`.
- **Zustand** — client state in `store/` directory with slices (e.g. `store/ui.ts`, `store/user.ts`). No single `store/app.ts`.
- **better-auth** — server instance at `lib/auth.ts`, React client at `lib/auth-client.ts`.
- **Drizzle ORM + postgres** — schema in `db/schema.ts`, migrations in `db/migrate.ts`.
- **axios** — client-side HTTP only via the `api` instance in `lib/api.ts`. Never use axios in Server Components.
- **sonner** — `<Toaster />` mounted in `app/layout.tsx`.
- **Path alias** — `@/` maps to repo root. Use `@/components`, `@/lib`, `@/hooks`, etc.

`app/layout.tsx` wraps children in `<Providers>` (QueryProvider + ThemeProvider) and mounts `<Toaster />`.

## Naming conventions

| Location                | Convention | Example                           |
| ----------------------- | ---------- | --------------------------------- |
| `app/` route folders    | kebab-case | `app/user-profile/`               |
| Component files         | PascalCase | `OrderTable.tsx`, `StatsCard.tsx` |
| `_components/` folders  | PascalCase | `_components/OrderTable/`         |
| Hook files              | camelCase  | `useOrderFilters.ts`              |
| `lib/` / `utils/` files | kebab-case | `lib/format-date.ts`              |
| `types/` files          | kebab-case | `types/order.ts`                  |
| Zustand store slices    | kebab-case | `store/ui.ts`, `store/user.ts`    |

## Component structure

Page-specific components live in `_components/` colocated next to the route. Only truly shared components (used in 2+ routes) go in `components/` at root.

**Nesting rules (apply recursively at every level):**

```
# No subcomponents → flat file
_components/
  StatsCard.tsx

# Exactly 1 subcomponent → folder, no _components/
_components/
  OrderTable/
    OrderTable.tsx
    OrderRow.tsx

# 2+ subcomponents → folder + _components/ inside
_components/
  OrderTable/
    OrderTable.tsx
    _components/
      OrderRow.tsx        ← flat, no subcomponents of its own
      OrderFilters.tsx    ← flat, no subcomponents of its own
      OrderTab/           ← folder, because it has 1 subcomponent
        OrderTab.tsx
        OrderTabItem.tsx
```

Full route example:

```
app/
  dashboard/
    page.tsx
    layout.tsx
    _components/
      StatsCard.tsx
      RevenueChart.tsx
      OrderTable/
        OrderTable.tsx
        _components/
          OrderRow.tsx
          OrderFilters.tsx

components/               ← shared across 2+ routes only
  ui/                     ← shadcn primitives
  Navbar.tsx
  Sidebar.tsx
```

## Strict conventions (enforce on every file)

- **Arrow functions only.** Never `export default function`.
- **No barrel files.** Do not create `index.ts` that re-exports multiple modules. Direct imports only:
  ```ts
  // ❌
  import { Button, Card } from "@/components/ui";
  // ✅
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  ```
- **No `"use client"` in hook files** — directive goes on the calling component only.
- **Hook return shape by type:**
  - Mutation hooks → tuple: `const [mutate, { isPending }] = useCreateX()`
  - Query hooks → object: `const { data, isPending } = useGetX()`
- **`type` only, never `interface`.** No `any`. No non-null assertion (`!`).
  - `unknown` and `never` are allowed when semantically correct.
- **Server Components** — use native `fetch` directly. Axios is client-side only.
- **All client HTTP via `api`** from `lib/api.ts`. Never raw `fetch` in client components (except presigned Storage PUT).
- **Forms:** shadcn Form + react-hook-form + zod + zodResolver. Always.
- **Dialogs:** `useRef` + `forwardRef` + `useImperativeHandle`. Never `useState` boolean in parent.
- **onError in hooks:** `(error: { message?: string }) => toast.error(error?.message ?? "Fallback")`
- **First line of every `.ts`/`.tsx`:** `// path/to/file.ts`

## File length limits (hard rules)

| Location                        | Max lines | Rule                                 |
| ------------------------------- | --------- | ------------------------------------ |
| `app/` pages                    | 80        | layout/composition only, no logic    |
| `components/`                   | 150       | split into subcomponents if exceeded |
| `hooks/`                        | 100       | extract helpers if exceeded          |
| `lib/` / `utils/`               | 80        | per file                             |
| Server actions / route handlers | 60        |                                      |
| `types/`                        | no limit  | data only                            |

Split before adding more code — not after.
