# QueueOn - Line Standing Marketplace

Marketplace connecting Requesters (need someone to stand in line) with Providers (stand in line for pay) in Lima, Peru.

## Tech Stack

- Next.js 15 (App Router) + TypeScript
- Supabase (Auth + Postgres + RLS)
- shadcn/ui + Tailwind CSS
- Zod validation

## Setup

1. Clone and install:
   ```bash
   npm install
   ```

2. Create `.env.local` from the example:
   ```bash
   cp .env.local.example .env.local
   ```

3. Set your Supabase credentials in `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

4. Run the migration in your Supabase SQL editor:
   - Open `supabase/migrations/001_schema.sql`
   - Execute it in your Supabase project's SQL editor

5. Run the dev server:
   ```bash
   npm run dev
   ```

6. Open http://localhost:3000

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous/public key |

## Project Structure

```
src/
├── app/
│   ├── actions/          # Server Actions
│   ├── auth/             # Login/Register
│   ├── dashboard/        # Role-aware dashboard
│   ├── my-jobs/          # Provider's accepted jobs
│   ├── profile/          # Profile editing
│   └── requests/         # Request CRUD
├── components/           # Shared components
│   └── ui/               # shadcn/ui components
└── lib/
    ├── supabase/         # Supabase client/server/middleware
    ├── validators/       # Zod schemas
    ├── types.ts          # TypeScript types
    └── utils.ts          # Utilities
```

## Districts

- Miraflores
- San Isidro
- Santiago de Surco
