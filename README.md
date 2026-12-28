# GuauWay

Plataforma colaborativa de mascotas perdidas y encontradas construida con **Next.js App Router + TypeScript**, **Tailwind CSS**, **Leaflet + OpenStreetMap** y **Supabase** (PostgreSQL + PostGIS, Auth, Storage, Realtime). Preparada para empaquetado móvil con **Capacitor**.

## Requisitos

- Node.js 22 o superior
- Un proyecto de Supabase con las migraciones `supabase/migrations/20261227_phase1_guauway.sql` y `supabase/migrations/20261228_phase2_guauway.sql` aplicadas

## Configuración local

1. Instala dependencias:

   ```bash
   npm install
   ```

2. Copia la plantilla de variables de entorno y completa los valores de tu proyecto Supabase:

   ```bash
   cp .env.example .env.local
   ```

   - `NEXT_PUBLIC_SUPABASE_URL`: URL del proyecto (p. ej. `https://<project-ref>.supabase.co`).
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: clave publicable (`sb_publishable_...`). Nunca uses `service_role` en el cliente.

3. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

   Abre [http://localhost:3000](http://localhost:3000).

## Verificación

```bash
npm run lint
npm run build
```

## Estructura

- `src/app/`: rutas App Router (`/`, `/perdidos`, `/encontrados`, `/mapa`, `/publicar`, `/perfil`, `/refugios`, `/recursos`, `/login`).
- `src/components/`: UI por dominio (`layout/`, `ui/`, `mascotas/`, `mapa/`, `auth/`, `publicar/`, `perfil/`, `refugios/`). El mapa de Leaflet se carga dinámicamente solo en cliente (`ssr: false`).
- `src/lib/supabase/`: clientes SSR/browser, consultas tipadas, Realtime y subida a Storage.
- `src/types/`: tipos de dominio y del esquema de Supabase.
- `src/proxy.ts`: refresco de sesión de Supabase (Next.js 16).
- `supabase/migrations/`: migraciones SQL del proyecto.
- `capacitor.config.ts`: configuración para el empaquetado móvil.

Consulta `AGENTS.md` para las reglas de arquitectura y seguridad del proyecto.
