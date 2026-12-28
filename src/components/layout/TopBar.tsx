"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CirclePlus, LogIn } from "lucide-react";
import { RUTAS } from "@/lib/constants";
import { BrandMark } from "@/components/ui/BrandMark";

const ENLACES = [
  { href: RUTAS.inicio, etiqueta: "Inicio" },
  { href: RUTAS.perdidos, etiqueta: "Perdidos" },
  { href: RUTAS.encontrados, etiqueta: "Encontrados" },
  { href: RUTAS.mapa, etiqueta: "Mapa" },
  { href: RUTAS.refugios, etiqueta: "Refugios" },
  { href: RUTAS.recursos, etiqueta: "Recursos" },
] as const;

export function TopBar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandMark />

        <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
          {ENLACES.map(({ href, etiqueta }) => {
            const activo = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={activo ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  activo
                    ? "bg-guauway-primary-soft text-guauway-primary-dark"
                    : "text-guauway-muted hover:bg-slate-100 hover:text-guauway-ink"
                }`}
              >
                {etiqueta}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={RUTAS.publicar}
            className="hidden min-h-11 items-center gap-2 rounded-xl bg-guauway-primary px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-guauway-primary-dark md:inline-flex"
          >
            <CirclePlus className="size-4" aria-hidden="true" />
            Publicar reporte
          </Link>
          <Link
            href={RUTAS.login}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-medium text-guauway-ink transition-colors hover:bg-slate-100 md:px-4"
          >
            <LogIn className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Iniciar sesión</span>
            <span className="sm:hidden">Entrar</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
