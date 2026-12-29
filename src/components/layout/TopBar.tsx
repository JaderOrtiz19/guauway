"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CirclePlus, LogIn, UserRound } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { RUTAS } from "@/lib/constants";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { BrandMark } from "@/components/ui/BrandMark";
import { BotonCerrarSesion } from "@/components/ui/BotonCerrarSesion";
import { SelectorTema } from "@/components/ui/SelectorTema";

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
  const [usuario, setUsuario] = useState<User | null>(null);

  useEffect(() => {
    const supabase = crearClienteNavegador();
    let activo = true;

    void supabase.auth.getUser().then(({ data }) => {
      if (activo) setUsuario(data.user ?? null);
    });

    const { data: suscripcion } = supabase.auth.onAuthStateChange((_evento, sesion) => {
      setUsuario(sesion?.user ?? null);
    });

    return () => {
      activo = false;
      suscripcion.subscription.unsubscribe();
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-borde bg-cristal pt-safe backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <BrandMark />

        <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
          {ENLACES.map(({ href, etiqueta }) => {
            const activo = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={activo ? "page" : undefined}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  activo
                    ? "bg-terracota-suave text-terracota-oscuro"
                    : "text-tinta-suave hover:bg-superficie hover:text-tinta"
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
            className="hidden min-h-11 items-center gap-2 rounded-xl bg-terracota-cta px-4 text-sm font-semibold text-on-terracota transition-[background-color,box-shadow] hover:bg-terracota-hover md:inline-flex"
          >
            <CirclePlus className="size-4" aria-hidden="true" />
            Publicar reporte
          </Link>

          <SelectorTema />

          {usuario ? (
            <div className="flex items-center gap-1.5">
              <Link
                href={RUTAS.perfil}
                aria-label="Ir a mi perfil"
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-borde bg-papel px-2.5 text-sm font-semibold text-tinta transition-colors hover:border-borde-fuerte hover:bg-superficie"
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-terracota-suave text-terracota-oscuro">
                  <UserRound className="size-4" aria-hidden="true" />
                </span>
                <span className="hidden max-w-28 truncate lg:inline">
                  {usuario.user_metadata?.nombre || usuario.email?.split("@")[0]}
                </span>
              </Link>
              <BotonCerrarSesion className="inline-flex size-11 items-center justify-center rounded-xl border border-borde bg-papel text-tinta-suave transition-colors hover:border-borde-fuerte hover:bg-superficie hover:text-tinta" />
            </div>
          ) : (
            <Link
              href={RUTAS.login}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-borde bg-papel px-3 text-sm font-semibold text-tinta transition-colors hover:border-borde-fuerte hover:bg-superficie sm:px-4"
            >
              <LogIn className="size-4 text-terracota" aria-hidden="true" />
              <span className="hidden sm:inline">Iniciar sesión</span>
              <span className="sm:hidden">Entrar</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
