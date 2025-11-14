# voxBox - AI Coding Agent Instructions

## Project Status

Early development phase - auth foundation complete, preparing UI/UX for data visualization. Database schema and API routes pending team discussion.

## Project Overview

Next.js 16 (App Router) + Supabase authentication app. React Server Components by default, with client components marked `'use client'`. Uses shadcn components and tailwind for styling.

## Project description

VoxBox je součástí širšího projektu „Chytrá škola“. Jedná se o mobilní IoT systém vytvořený pro rychlý a anonymní sběr odezvy konzumentů zboží a služeb ve škole, a to prostřednictvím zařízení s fyzickými tlačítky. Součástí uceleného řešení je webová, uživatelská platforma, umožňující vyhodnocení reálného feedbacku s grafickým výstupem. Zařízení se zapůjčuje uživatelům provozujícím ve škole různé služby či zajišťujícím zboží, kde je žádoucí zjistit zpětnou vazbu jejich konzumentů. Může se jednat o lektory, kteří chtějí získat odezvu obecenstva na své přednášky či skripta, výzkumníky sbírající předem definované odpovědi na své otázky, až pro provozovatele nápojových či jídelních automatů, které zajímá kvalita svých stávajících produktů či poptávka po nových. Registrovaná zařízení je možno si od školy zapůjčit krátkodobě (hodiny až dny) či dlouhodobě (měsíce a roky). Zařízení je pro krátkodobé užití napájeno bateriově či pro dlouhodobé užití je možno jej zapojit do el. sítě. Zařízení voxBox obsahuje čtyři odolná mechanická tlačítka. Každé tlačítko reprezentuje kategorii či odpověď, kterou si zapůjčitel může sám definovat a na zařízení popsat pomocí výměnného štítku (např. 1 = vynikající, 2 = dobré, 3 = špatné, 4 = velmi špatné, popř. A/B/C/D apod.). Stisky jsou anonymní, nijak nekontrolované, které se okamžitě odesílají na vyhrazený server, kde se agregují do databáze. Nad databází pracuje webová aplikace. Po přihlášení do webového prostředí může zapůjčitel u svých zařízení, v uživatelsky přívětivém a multiplatformním prostředí responzivního webového formátu zobrazovat, vyhodnocovat či exportovat svá data.

Webová aplikace voxBox umožňuje:

- Real-time dashboard s grafy (sloupcové či koláčové s aktuální distribucí měření a možnost je veřejně zpřístupnit).
- Historické analýzy (např. výběr období, zda se jedná o jednu otázku či sekvence otázek s různými odpovědi, vyhodnocení správných a špatných odpovědí).
- Export dat (CSV, PDF).

**Localization**: All user-facing text in Czech, code/comments in English.

## Stack & Dependencies

- **Framework**: Next.js 16 (App Router), React 19
- **Auth**: Supabase SSR (@supabase/ssr) - server-side only pattern
- **UI**: shadcn/ui (New York style) + Radix UI primitives
- **Styling**: Tailwind CSS v4 with `cn()` utility from `@/lib/utils`
- **Icons**: lucide-react + react-icons (FaGithub for GitHub icon)
- **Package Manager**: pnpm

## Critical Architecture Patterns

### 1. Supabase Server-Side Pattern

**Always use server-side Supabase client**. No client-side Supabase initialization exists in this project.

```typescript
// ✅ Correct - Server component/action
import { createClient } from '@/utils/supabase/server'

async function ServerComponent() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
}
```

**File**: `utils/supabase/server.ts` - Uses cookie-based session management via `@supabase/ssr`.

### 2. Authentication Flow

**Server Actions in `app/auth/actions.ts`** handle all auth operations:

- `signInWithEmail(formData)` - Email/password login
- `signUpWithEmail(formData)` - Registration with email verification
- `signInWithGitHub()` - OAuth flow with callback redirect
- `signOut()` - Session termination

**OAuth Callback**: `/auth/callback/route.ts` exchanges auth code for session, handles production forwarded host detection.

**User State**: Check auth in server components via `createClient()` then `supabase.auth.getUser()` (see `components/navbar.tsx`).

### 3. Client Component Pattern

Auth pages (`login`, `register`) are client components that:

1. Use React state for loading/error UI
2. Call server actions via form actions or async handlers
3. Display Czech labels for all user-facing text

```tsx
'use client'

const handleAction = async (formData: FormData) => {
  setIsLoading(true)
  const result = await serverAction(formData)
  if (result?.error) setError(result.error)
}

return <form action={handleAction}>...</form>
```

### 4. Component Conventions

- **Path Aliases**: `@/*` resolves to project root (tsconfig paths)
- **UI Components**: shadcn/ui in `components/ui/`, use Radix primitives
- **Styling**: Always use `cn()` for conditional classes (never raw clsx/twMerge)
- **Server Components**: Default - async, fetch data directly, no hooks
- **Navigation**: `<Link>` from next/link, programmatic redirects via `redirect()` from next/navigation
- **Localization**: All button labels, form fields, error messages, and UI text in Czech

### 5. shadcn/ui Integration

Config in `components.json` defines:

- Style: "new-york"
- Base color: "neutral"
- Icons: react-icons
- Aliases: `@/components`, `@/lib/utils`, `@/components/ui`

**Add components**: `npx shadcn@latest add <component>`

## Development Workflow

### Commands

```bash
pnpm dev          # Start dev server (localhost:3000)
pnpm build        # Production build
pnpm lint         # ESLint check
```

### Environment Variables

Required in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

### Deployment

Deploy to Vercel via GitHub integration. Environment variables must be configured in Vercel project settings.

## Key Files Reference

- **Auth Logic**: `app/auth/actions.ts` (server actions)
- **Supabase Client**: `utils/supabase/server.ts` (cookie-based SSR)
- **Layout**: `app/layout.tsx` (Geist fonts, global navbar)
- **Navbar**: `components/navbar.tsx` (async server component, checks auth)
- **OAuth Callback**: `app/auth/callback/route.ts` (code exchange)

## Common Tasks

### Adding a New Authenticated Route

1. Check auth in server component: `const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser()`
2. Redirect if `!user`: `redirect('/auth/login')`
3. Access user data from `user.email`, `user.user_metadata`

### Creating Form with Server Action

1. Define action in `app/auth/actions.ts` (or relevant actions file)
2. Use `'use server'` directive
3. Accept `FormData` parameter
4. Return `{ error: string }` for client error handling (message in Czech)
5. Call `redirect()` on success

### Adding shadcn Component

```bash
npx shadcn@latest add <component-name>
# Uses New York style, adds to components/ui/
```

### Preparing for Data Visualization

Focus on:

- Clean, responsive layouts using shadcn/ui components
- Chart-ready component structure (consider recharts/shadcn charts when data model is ready)
- Loading states and error boundaries for async data
- Consistent spacing and typography using Tailwind utilities

## Pending Team Decisions

- **Database Schema**: Tables, relationships, RLS policies - do not implement data queries yet
- **API Routes**: Endpoint structure and data contracts - placeholder routes acceptable
- **Feature Routes**: `/boxy`, `/eventy` and other main features - structure ready, full implementation pending

## Known Issues / Technical Debt

- Register page uses English labels (needs Czech translation)
- No middleware for auth route protection (manual checks in each protected route)
- Register page password validation only client-side (no server-side confirmation)
- No error logging/monitoring setup yet
