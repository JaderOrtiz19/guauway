"use client";

import { useEffect, type ReactNode } from "react";
import { ThemeProvider, useTheme } from "next-themes";
import { PALETA, PALETA_OSCURA } from "@/lib/constants";

/** Mantiene la barra del navegador (theme-color) sincronizada con el tema activo. */
function SincronizarColorTema() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) return;
    meta.content = resolvedTheme === "dark" ? PALETA_OSCURA.arena : PALETA.arena;
  }, [resolvedTheme]);

  return null;
}

export function ProveedorTema({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      enableColorScheme
      disableTransitionOnChange
      storageKey="guauway-tema"
    >
      <SincronizarColorTema />
      {children}
    </ThemeProvider>
  );
}
