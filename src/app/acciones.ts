"use server";

import { revalidatePath } from "next/cache";
import { RUTAS } from "@/lib/constants";

/**
 * Invalida los listados tras publicar, editar o cerrar un reporte.
 *
 * Con Cache Components las consultas de mascotas son dinámicas (no usan
 * `use cache`), pero el router del cliente conserva rutas prefetch y visitadas.
 * Revalidar estas rutas desde una Server Action purga esa caché y obliga a
 * volver a leer los datos en la siguiente visita.
 */
export async function revalidarListadosMascotas(): Promise<void> {
  for (const ruta of [
    RUTAS.inicio,
    RUTAS.perdidos,
    RUTAS.encontrados,
    RUTAS.mapa,
  ]) {
    revalidatePath(ruta);
  }
}
