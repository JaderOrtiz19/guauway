"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

const sinSuscripcion = () => () => {};
const servidor = () => false;
const cliente = () => true;

export function SelectorTema() {
  const { resolvedTheme, setTheme } = useTheme();
  const reducirMovimiento = useReducedMotion();
  /** Evita desajuste de hidratación sin setState síncrono en un efecto. */
  const montado = useSyncExternalStore(sinSuscripcion, cliente, servidor);

  const oscuro = resolvedTheme === "dark";
  const etiqueta = montado
    ? oscuro
      ? "Cambiar a modo claro"
      : "Cambiar a modo oscuro"
    : "Cambiar tema";

  return (
    <motion.button
      type="button"
      onClick={() => setTheme(oscuro ? "light" : "dark")}
      aria-label={etiqueta}
      title={etiqueta}
      aria-pressed={montado ? oscuro : undefined}
      whileTap={reducirMovimiento ? undefined : { scale: 0.92 }}
      className="relative inline-flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-borde bg-papel text-tinta transition-[border-color,background-color] hover:border-borde-fuerte hover:bg-superficie"
    >
      <span
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-terracota-suave to-transparent opacity-0 transition-opacity hover:opacity-100"
        aria-hidden="true"
      />
      <AnimatePresence mode="wait" initial={false}>
        {montado ? (
          <motion.span
            key={oscuro ? "luna" : "sol"}
            initial={
              reducirMovimiento
                ? { opacity: 0 }
                : { opacity: 0, rotate: oscuro ? -70 : 70, scale: 0.6 }
            }
            animate={reducirMovimiento ? { opacity: 1 } : { opacity: 1, rotate: 0, scale: 1 }}
            exit={
              reducirMovimiento
                ? { opacity: 0 }
                : { opacity: 0, rotate: oscuro ? 70 : -70, scale: 0.6 }
            }
            transition={{ duration: reducirMovimiento ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex items-center justify-center"
          >
            {oscuro ? (
              <Moon className="size-[1.15rem] text-terracota" aria-hidden="true" />
            ) : (
              <Sun className="size-[1.15rem] text-terracota" aria-hidden="true" />
            )}
          </motion.span>
        ) : (
          <motion.span key="reserva" className="size-[1.15rem]" aria-hidden="true" />
        )}
      </AnimatePresence>
    </motion.button>
  );
}
