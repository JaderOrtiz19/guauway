<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# GuauWay — Reglas de Arquitectura

Plataforma de mascotas perdidas y encontradas, construida con **Next.js App Router + TypeScript**, **Tailwind CSS**, **Leaflet + OpenStreetMap**, **Supabase (PostgreSQL + PostGIS, Auth, Storage, Realtime)** y preparada para empaquetado móvil con **Capacitor**.

## Estructura limpia por módulos dentro de `src/`

- `src/app/`: rutas App Router, layouts, `globals.css` y páginas (sin lógica de negocio ni consultas inline).
- `src/components/`: componentes UI reutilizables, organizados por dominio (`ui/`, `layout/`, `mascotas/`, `mapa/`, `auth/`, `perfil/`). Componentes de mapa y Leaflet siempre cargados dinámicamente en cliente (`next/dynamic`, `ssr: false`).
- `src/lib/supabase/`: clientes Supabase (browser, servidor, middleware de sesión) y helpers tipados de Auth, Storage y consultas PostGIS. Nunca exponer `service_role` ni claves secretas al cliente; solo `NEXT_PUBLIC_` para la publishable key.
- `src/types/`: tipos compartidos de dominio (`Mascota`, `Reporte`, `Perfil`, `Refugio`, `Filtros`, etc.) y tipos generados desde la base de datos.
- `src/lib/`: utilidades puras (validación, formato de fechas/distancias, constantes de paleta y categorías).
- Configuración de Capacitor (`capacitor.config.ts`) y `public/` para assets estáticos propios (iconos, fuentes); **nunca** fotos de usuarios ni mascotas en disco local.

## Diseño mobile-first

- Pensar primero en celular: navegación inferior fija (Inicio, Perdidos, Mapa, Publicar, Perfil), áreas táctiles ≥ 44px, safe-area insets (`env(safe-area-inset-bottom)`), modales tipo bottom-sheet y scroll interno fluido.
- En escritorio (`md:` / `lg:`), la misma navegación se transforma en barra superior + layout con sidebar de filtros y grillas amplias; sin degradar la experiencia móvil.
- Usar `viewport-fit=cover`, tipografía legible, estados de carga/vacío/error y feedback accesible (contraste AA, etiquetas ARIA, foco visible).
- **Sistema de diseño editorial cálido** (fuente de verdad: `src/app/globals.css` y `src/lib/constants.ts` → `PALETA`):
  - Fondo arena `#FAF7F2`, tarjetas blancas `#FFFFFF` con borde `#EAE4DC`, tinta `#1C1917` y tinta suave `#6B625A`.
  - Terracota `#E85D3F` (CTAs y estado Perdida), verde bosque `#1E6B52` (Encontrada / Reunida), ámbar `#D97706` (Urgente).
  - Tipografía con `next/font/google`: **Fraunces** (`SOFT`, `WONK`) para títulos (`.text-display`) y **Plus Jakarta Sans** para interfaz.
  - Primitivas reutilizables: `.tarjeta`, `.campo`, `.boton-primario`, `.boton-secundario`, `.pb-safe`, `.pt-safe`.
  - Fotografía protagonista en tarjetas (4:3 / 4:5), badges flotantes, distancia y tiempo relativo, estados vacíos cuidados y micro-interacciones suaves (sin gradientes genéricos ni eyebrows en mayúsculas).

## Datos, seguridad y almacenamiento (obligatorio)

- **RLS obligatorio** en todas las tablas de `public` (y Storage objects): habilitar `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` y crear políticas explícitas con `TO authenticated` / `TO anon` + predicados de propiedad (`auth.uid() = user_id`). No usar `auth.role()` (deprecado), no basar autorización en `user_metadata`, no abusar de `SECURITY DEFINER`. Las políticas de `UPDATE` deben incluir `USING` y `WITH CHECK`; tener presente que `UPDATE` requiere política `SELECT`.
- **PostGIS para todo lo geográfico**: columna `geography(Point, 4326)` (o `geometry` + índice GIST), consultas por radio con `ST_DWithin`, distancias con `ST_Distance`, orden por cercanía y filtros de bbox; siempre con índices GIST y parámetros accionables desde PostgREST/RPC `SECURITY INVOKER`.
- **Fotos siempre en Supabase Storage** (buckets `mascotas` y `avatars` con políticas RLS, validación MIME/tamaño ≤ 5MB y redimensionado antes de subir). **Prohibido** guardar fotos en disco local ni rutas `/assets/images/mascotas/` del proyecto viejo.
- **Realtime** para nuevos reportes y notificaciones, con `supabase_realtime` publication y filtros por zona/tipo cuando aplique.
- Datos sensibles de contacto (teléfono/correo) solo visibles según política RLS; nunca exponer el correo de otros usuarios públicamente sin consentimiento.

## Skills obligatorias

Antes de escribir o revisar código que afecte a cada dominio, cargar y seguir estas skills:

- `@supabase` — Auth, RLS, Storage, Realtime, CLI/MCP y checklist de seguridad.
- `@supabase-postgres-best-practices` — diseño de esquema, índices, RLS, consultas geográficas y rendimiento Postgres.
- `@web-design-guidelines` — accesibilidad, UX y Web Interface Guidelines en cada vista responsive.
- `@vercel-react-best-practices` — rendimiento React/Next.js (Server Components, carga dinámica, bundling, imágenes y datos).

## Convenciones de desarrollo

- TypeScript estricto, componentes Server por defecto y `"use client"` solo cuando haya estado/efectos/Leaflet/Supabase en navegador.
- Consultas parametrizadas vía `supabase-js` o RPC; sin concatenación de SQL en el cliente.
- Variables de entorno en `.env.local` (plantilla `.env.example`), sin secretos versionados.
- Antes de cambios grandes de esquema o navegación, presentar el plan para aprobación; verificar siempre los cambios con `npm run lint` / `npm run build` y consultas de prueba en Supabase.
