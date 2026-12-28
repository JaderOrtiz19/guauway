import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { obtenerConfigSupabase } from "@/lib/supabase/env";
import type { Database } from "@/types/database";

export async function crearClienteServidor() {
  // Con Cache Components activo, las lecturas de cookies deben esperar a una
  // petición real en lugar de ejecutarse durante el prerender del shell estático.
  await connection();
  const { url, clave } = obtenerConfigSupabase();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, clave, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Los Server Components no pueden escribir cookies; src/proxy.ts
          // se encarga de refrescar la sesión en cada petición.
        }
      },
    },
  });
}
