import type { ReactNode } from "react";
import Link from "next/link";
import { RUTAS } from "@/lib/constants";
import { BottomNav } from "@/components/layout/BottomNav";
import { TopBar } from "@/components/layout/TopBar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-12 lg:px-8">
        {children}
      </main>
      <footer className="hidden border-t border-slate-200 bg-white md:block">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-sm text-guauway-muted lg:px-8">
          <p>© GuauWay · Juntos reunimos familias y mascotas.</p>
          <nav aria-label="Enlaces del pie de página" className="flex flex-wrap gap-5">
            <Link href={RUTAS.refugios} className="hover:text-guauway-primary-dark">
              Refugios
            </Link>
            <Link href={RUTAS.recursos} className="hover:text-guauway-primary-dark">
              Recursos
            </Link>
            <Link href={RUTAS.publicar} className="hover:text-guauway-primary-dark">
              Publicar reporte
            </Link>
          </nav>
        </div>
      </footer>
      <BottomNav />
    </div>
  );
}
