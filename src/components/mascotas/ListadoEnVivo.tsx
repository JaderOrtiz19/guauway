"use client";

import type { ReactNode } from "react";
import { useRealtimeRefresh } from "@/lib/supabase/realtime";

/** Envuelve el listado del servidor y lo refresca al llegar cambios en tiempo real. */
export function ListadoEnVivo({ children }: { children: ReactNode }) {
  useRealtimeRefresh();
  return <>{children}</>;
}
