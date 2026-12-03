# Surf-inc

TypeScript monorepo powered by pnpm workspaces.

## Stack

- **Web (`apps/web`)**: Next.js (App Router), Tailwind CSS, PixiJS
- **API (`apps/api`)**: Express, TypeScript
- **Shared (`packages/shared`)**: Shared TypeScript types and validation helpers
- **Tooling**: pnpm, Biome, Vitest

## Getting Started

```bash
pnpm install
pnpm dev
```

- Web app: `http://localhost:3000`
- Express API: `http://localhost:4000`

## Scripts

- `pnpm dev`: Build `@surf-inc/shared` and start web + API in watch mode
- `pnpm build`: Build all workspace packages
- `pnpm typecheck`: Run TypeScript type checking across all packages
- `pnpm test`: Run Vitest suites across all packages
- `pnpm lint`: Run Biome lint and formatting checks
- `pnpm format`: Auto-format codebase with Biome
