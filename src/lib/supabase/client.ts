"use client";

import { createBrowserClient } from "@supabase/ssr";
import { obtenerConfigSupabase } from "@/lib/supabase/env";
import type { Database } from "@/types/database";

export function crearClienteNavegador() {
  const { url, clave } = obtenerConfigSupabase();
  return createBrowserClient<Database>(url, clave);
}
