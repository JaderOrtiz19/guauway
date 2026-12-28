"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Map, Plus, Search, UserRound } from "lucide-react";
import { RUTAS } from "@/lib/constants";

const ITEMS = [
  { href: RUTAS.inicio, etiqueta: "Inicio", Icono: House },
  { href: RUTAS.perdidos, etiqueta: "Perdidos", Icono: Search },
  { href: RUTAS.mapa, etiqueta: "Mapa", Icono: Map },
  { href: RUTAS.perfil, etiqueta: "Perfil", Icono: UserRound },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const publicarActivo = pathname === RUTAS.publicar;

  return (
    <nav
      aria-label="Navegación principal móvil"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-borde bg-papel/96 pb-safe shadow-[0_-8px_30px_-22px_rgba(28,25,23,0.45)] backdrop-blur-md md:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5 items-end">
        {ITEMS.slice(0, 2).map(({ href, etiqueta, Icono }) => {
          const activo = pathname === href || (href === RUTAS.perdidos && pathname === RUTAS.encontrados);
          return (
            <li key={href}>
              <NavItem href={href} etiqueta={etiqueta} Icono={Icono} activo={activo} />
            </li>
          );
        })}

        <li className="flex justify-center">
          <Link
            href={RUTAS.publicar}
            aria-label="Publicar una mascota"
            aria-current={publicarActivo ? "page" : undefined}
            className="-mt-5 flex size-14 flex-col items-center justify-center rounded-full border-4 border-arena bg-terracota text-white shadow-[0_8px_20px_-6px_rgba(232,93,63,0.75)] transition-colors hover:bg-terracota-oscuro active:scale-95"
          >
            <Plus className="size-6" strokeWidth={2.6} aria-hidden="true" />
            <span className="sr-only">Publicar</span>
          </Link>
        </li>

        {ITEMS.slice(2).map(({ href, etiqueta, Icono }) => {
          const activo = pathname === href;
          return (
            <li key={href}>
              <NavItem href={href} etiqueta={etiqueta} Icono={Icono} activo={activo} />
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function NavItem({
  href,
  etiqueta,
  Icono,
  activo,
}: {
  href: string;
  etiqueta: string;
  Icono: typeof House;
  activo: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      className={`flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors ${
        activo ? "text-terracota-oscuro" : "text-tinta-suave hover:text-tinta"
      }`}
    >
      <span
        className={`flex size-8 items-center justify-center rounded-xl transition-colors ${
          activo ? "bg-terracota-suave" : "bg-transparent"
        }`}
      >
        <Icono className="size-5" strokeWidth={activo ? 2.3 : 1.9} aria-hidden="true" />
      </span>
      <span>{etiqueta}</span>
    </Link>
  );
}
