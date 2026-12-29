"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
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
  const reducirMovimiento = useReducedMotion();
  const publicarActivo = pathname === RUTAS.publicar;

  const esActivo = (href: string) =>
    pathname === href || (href === RUTAS.perdidos && pathname === RUTAS.encontrados);

  return (
    <nav
      aria-label="Navegación principal móvil"
      className="isla-flotante fixed inset-x-4 z-50 md:hidden"
    >
      <ul className="borde-luz relative mx-auto grid max-w-md grid-cols-5 items-center rounded-[1.75rem] border border-borde-fuerte bg-cristal-fuerte px-1.5 py-1.5 shadow-[0_16px_40px_-16px_var(--gw-sombra-fuerte)] backdrop-blur-xl">
        {ITEMS.slice(0, 2).map(({ href, etiqueta, Icono }) => (
          <li key={href}>
            <NavItem
              href={href}
              etiqueta={etiqueta}
              Icono={Icono}
              activo={esActivo(href)}
              reducirMovimiento={reducirMovimiento}
            />
          </li>
        ))}

        <li className="flex justify-center">
          <motion.div whileTap={reducirMovimiento ? undefined : { scale: 0.92 }}>
            <Link
              href={RUTAS.publicar}
              aria-label="Publicar una mascota"
              aria-current={publicarActivo ? "page" : undefined}
              className="-mt-6 flex size-14 flex-col items-center justify-center rounded-full border-[3px] border-papel bg-terracota-cta text-on-terracota shadow-[0_10px_24px_-8px_var(--gw-terracota)] transition-colors hover:bg-terracota-hover"
            >
              <Plus className="size-6" strokeWidth={2.5} aria-hidden="true" />
              <span className="sr-only">Publicar</span>
            </Link>
          </motion.div>
        </li>

        {ITEMS.slice(2).map(({ href, etiqueta, Icono }) => (
          <li key={href}>
            <NavItem
              href={href}
              etiqueta={etiqueta}
              Icono={Icono}
              activo={esActivo(href)}
              reducirMovimiento={reducirMovimiento}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function NavItem({
  href,
  etiqueta,
  Icono,
  activo,
  reducirMovimiento,
}: {
  href: string;
  etiqueta: string;
  Icono: typeof House;
  activo: boolean;
  reducirMovimiento: boolean | null;
}) {
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 text-[10.5px] font-semibold transition-colors ${
        activo ? "text-terracota-texto" : "text-tinta-suave hover:text-tinta"
      }`}
    >
      {activo ? (
        <motion.span
          layoutId="isla-activo"
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl bg-terracota-suave"
          transition={{
            type: reducirMovimiento ? "tween" : "spring",
            duration: reducirMovimiento ? 0 : 0.35,
            bounce: 0.15,
          }}
        />
      ) : null}
      <Icono
        className="relative size-5"
        strokeWidth={activo ? 2.3 : 1.85}
        aria-hidden="true"
      />
      <span className="relative">{etiqueta}</span>
    </Link>
  );
}
