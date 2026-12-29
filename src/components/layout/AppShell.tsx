import type { ReactNode } from "react";
import Link from "next/link";
import { RUTAS } from "@/lib/constants";
import { BottomNav } from "@/components/layout/BottomNav";
import { TopBar } from "@/components/layout/TopBar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-tinta focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Saltar al contenido
      </a>
      <TopBar />
      <main
        id="contenido"
        className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-6 sm:px-6 md:pb-12 lg:px-8"
      >
        {children}
      </main>
      <footer className="hidden border-t border-borde bg-papel md:block">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-sm text-tinta-suave lg:px-8">
          <p className="font-medium text-tinta">GuauWay · Cada camino lleva a casa.</p>
          <nav aria-label="Enlaces del pie de página" className="flex flex-wrap gap-5">
            <Link href={RUTAS.refugios} className="transition-colors hover:text-terracota-oscuro">
              Refugios
            </Link>
            <Link href={RUTAS.recursos} className="transition-colors hover:text-terracota-oscuro">
              Recursos
            </Link>
            <Link href={RUTAS.publicar} className="transition-colors hover:text-terracota-oscuro">
              Publicar reporte
            </Link>
            <Link href={RUTAS.privacidad} className="transition-colors hover:text-terracota-oscuro">
              Privacidad
            </Link>
          </nav>
        </div>
      </footer>
      <BottomNav />
    </div>
  );
}
