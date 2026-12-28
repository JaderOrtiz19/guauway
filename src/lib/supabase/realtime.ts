"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { crearClienteNavegador } from "@/lib/supabase/client";

/**
 * Refresca los Server Components cuando llegan cambios en `mascotas` o
 * `notificaciones` (ambas tablas están en `supabase_realtime`).
 * Usa un pequeño debounce para agrupar ráfagas de eventos.
 */
export function useRealtimeRefresh(activo = true): void {
  const router = useRouter();

  useEffect(() => {
    if (!activo) return;

    const supabase = crearClienteNavegador();
    let temporizador: ReturnType<typeof setTimeout> | null = null;

    const refrescar = () => {
      if (temporizador) clearTimeout(temporizador);
      temporizador = setTimeout(() => router.refresh(), 250);
    };

    const canal = supabase
      .channel("guauway-cambios")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "mascotas" },
        refrescar,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notificaciones" },
        refrescar,
      )
      .subscribe();

    return () => {
      if (temporizador) clearTimeout(temporizador);
      void supabase.removeChannel(canal);
    };
  }, [activo, router]);
}
