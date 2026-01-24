# voxBox

Mobilní IoT systém pro rychlý a anonymní sběr zpětné vazby prostřednictvím zařízení s fyzickými tlačítky.

## Rychlý start

1.  Nainstalujte závislosti:

    ```bash
    pnpm install
    ```

2.  Spusťte vývojový server:

    ```bash
    pnpm dev
    ```

3.  Otevřete [http://localhost:3000](http://localhost:3000).

## Konfigurace

Pro spuštění projektu je potřeba vytvořit soubor `.env.local` s následujícími proměnnými:

```env
NEXT_PUBLIC_SUPABASE_URL=vaše-supabase-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=váš-supabase-anonymní-klíč
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Struktura projektu

### Hlavní Technologie

- **Next.js (App Router)**: Frontend i Backend framework.
- **Supabase**: Databáze (PostgreSQL) a Autentifikace.
- **Shadcn/ui & Tailwind CSS**: UI komponenty a stylování.

### Adresářová Struktura

#### `app/` (Routing a Stránky)

- `page.tsx`: Landing page (domovská stránka).
- `auth/`: Stránky pro přihlášení, registraci a ověření emailu.
- `admin/`: Administrátorské rozhraní.
  - `boxes/`: Správa IoT krabiček (Boxů).
  - `users/`: Správa uživatelů.
- `events/`: Správa Eventů (kampaní).
  - `[id]/`: Detail eventu (statistiky, editace).
- `share/[id]/`: **Veřejná** stránka pro sdílení výsledků eventu.
- `api/`: API endpointy.

#### `components/` (UI Prvky)

- `ui/`: Základní komponenty (Button, Input, Dialog...).
- **Feature komponenty**: Specifické pro aplikaci, např.:
  - `event-card.tsx`, `event-actions-menu.tsx`: Zobrazení eventů a akcí.
  - `event-charts.tsx`, `event-live-stats.tsx`: Grafy a real-time statistiky.
  - `create-event-dialog.tsx`, `edit-event-dialog.tsx`: Formuláře.

#### `utils/` (Logika a Pomocné Funkce)

- `supabase/`: Konfigurace klienta pro databázi.
- `services/`: **Data Access Layer (DAL)** - komunikace s databází.
  - `box-service.ts`: Správa boxů a oprávnění.
  - `event-service.ts`: CRUD operace pro eventy.
  - `report-service.ts`: Práce s raw daty (hlasy).
- `auth-service.ts`: Logika rolí (Owner > Admin > Operator > User).

#### `types/`

- TypeScript definice databázových tabulek (`Event`, `Box`, `User`) a rolí.
