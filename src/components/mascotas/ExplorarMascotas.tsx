import { Suspense } from "react";
import Link from "next/link";
import { MAPA_CENTRO, RUTAS } from "@/lib/constants";
import { crearClienteServidor } from "@/lib/supabase/server";
import {
  obtenerMascotaPorId,
  obtenerMascotasCercanas,
} from "@/lib/supabase/queries";
import { EmptyState } from "@/components/ui/EmptyState";
import { FiltrosExplorar, type ParametrosExplorar } from "@/components/mascotas/FiltrosExplorar";
import { MascotaCard } from "@/components/mascotas/MascotaCard";
import { ListadoEnVivo } from "@/components/mascotas/ListadoEnVivo";
import { DetalleMascotaUrl } from "@/components/mascotas/DetalleMascotaUrl";
import type { Especie, EstadoMascota } from "@/types/domain";

type ParamsCrudos = Record<string, string | string[] | undefined>;

function texto(params: ParamsCrudos, clave: string): string | undefined {
  const valor = params[clave];
  const plano = Array.isArray(valor) ? valor[0] : valor;
  return plano?.trim() || undefined;
}

function esEspecie(valor: string | undefined): Especie | undefined {
  return valor === "perro" || valor === "gato" || valor === "otro" ? valor : undefined;
}

export async function ExplorarMascotas({
  searchParams,
  estado,
  action,
}: {
  searchParams: Promise<ParamsCrudos>;
  estado: EstadoMascota;
  action: string;
}) {
  const params = await searchParams;
  const especie = esEspecie(texto(params, "especie"));
  const distanciaParam = texto(params, "distancia");
  const distanciaCruda = distanciaParam ? Number(distanciaParam) : NaN;
  const distanciaKm = [1, 5, 10, 25, 50].includes(distanciaCruda) ? distanciaCruda : undefined;
  const urgente = texto(params, "urgente") === "1";
  const q = texto(params, "q") ?? "";
  const idDetalle = texto(params, "mascota");

  const cliente = await crearClienteServidor();
  const [{ data: sesion }, mascotas] = await Promise.all([
    cliente.auth.getUser(),
    obtenerMascotasCercanas(cliente, {
      lat: MAPA_CENTRO.lat,
      lng: MAPA_CENTRO.lng,
      radioKm: distanciaKm,
      estado,
      especie,
      busqueda: q,
      soloUrgentes: urgente,
      limite: 100,
    }),
  ]);

  let mascotaDetalle = mascotas.find((m) => m.id === idDetalle) ?? null;
  if (idDetalle && !mascotaDetalle) {
    try {
      mascotaDetalle = await obtenerMascotaPorId(cliente, idDetalle);
    } catch {
      mascotaDetalle = null;
    }
  }

  const filtros: ParametrosExplorar = { especie, distanciaKm, urgente, q };

  return (
    <div className="space-y-6">
      <FiltrosExplorar action={action} filtros={filtros} total={mascotas.length} />

      <ListadoEnVivo>
        {mascotas.length === 0 ? (
          <EmptyState
            titulo="No encontramos reportes con estos filtros"
            descripcion="Prueba quitando algún filtro o ampliando la distancia. Si aún no hay reportes, puedes publicar el primero."
            accion={
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Link
                  href={action}
                  className="boton-secundario min-h-11"
                >
                  Ver todos los reportes
                </Link>
                <Link href={RUTAS.publicar} className="boton-primario min-h-11">
                  Publicar un reporte
                </Link>
              </div>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {mascotas.map((mascota, indice) => (
              <MascotaCard
                key={mascota.id}
                mascota={mascota}
                href={`${action}?${new URLSearchParams({
                  ...(q ? { q } : {}),
                  ...(especie ? { especie } : {}),
                  ...(distanciaKm ? { distancia: String(distanciaKm) } : {}),
                  ...(urgente ? { urgente: "1" } : {}),
                  mascota: mascota.id,
                }).toString()}`}
                prioridad={indice < 3}
              />
            ))}
          </div>
        )}
      </ListadoEnVivo>

      <Suspense fallback={null}>
        <DetalleMascotaUrl mascota={mascotaDetalle} usuarioId={sesion.user?.id ?? null} />
      </Suspense>
    </div>
  );
}
