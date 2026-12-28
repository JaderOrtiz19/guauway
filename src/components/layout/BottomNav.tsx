"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CirclePlus, House, Map, Search, UserRound } from "lucide-react";
import { RUTAS } from "@/lib/constants";

const ITEMS = [
  { href: RUTAS.inicio, etiqueta: "Inicio", Icono: House },
  { href: RUTAS.perdidos, etiqueta: "Perdidos", Icono: Search },
  { href: RUTAS.mapa, etiqueta: "Mapa", Icono: Map },
  { href: RUTAS.publicar, etiqueta: "Publicar", Icono: CirclePlus },
  { href: RUTAS.perfil, etiqueta: "Perfil", Icono: UserRound },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación principal móvil"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 pb-safe shadow-[0_-4px_20px_rgba(15,23,42,0.06)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {ITEMS.map(({ href, etiqueta, Icono }) => {
          const activo = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={activo ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors ${
                  activo
                    ? "text-guauway-primary-dark"
                    : "text-guauway-muted hover:text-guauway-ink"
                }`}
              >
                <span
                  className={`flex size-8 items-center justify-center rounded-xl transition-colors ${
                    activo ? "bg-guauway-primary-soft" : "bg-transparent"
                  }`}
                >
                  <Icono className="size-5" aria-hidden="true" />
                </span>
                <span>{etiqueta}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
