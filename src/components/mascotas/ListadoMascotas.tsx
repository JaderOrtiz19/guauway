import Link from "next/link";
import { MAPA_CENTRO, RUTAS } from "@/lib/constants";
import { MascotaCard } from "@/components/mascotas/MascotaCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { crearClienteServidor } from "@/lib/supabase/server";
import { obtenerMascotasCercanas } from "@/lib/supabase/queries";
import type { EstadoMascota } from "@/types/domain";

export async function ListadoMascotas({ estado }: { estado: EstadoMascota }) {
  const cliente = await crearClienteServidor();
  const mascotas = await obtenerMascotasCercanas(cliente, {
    lat: MAPA_CENTRO.lat,
    lng: MAPA_CENTRO.lng,
    radioKm: 50,
    estado,
    limite: 24,
  });

  if (mascotas.length === 0) {
    return (
      <EmptyState
        titulo={
          estado === "perdida"
            ? "Aún no hay reportes de mascotas perdidas"
            : "Aún no hay reportes de mascotas encontradas"
        }
        descripcion="Sé la primera persona en publicar un reporte en GuauWay y ayuda a la comunidad a encontrar a su mascota."
        accion={
          <Link
            href={RUTAS.publicar}
            className="inline-flex min-h-11 items-center rounded-xl bg-guauway-primary px-5 text-sm font-semibold text-white hover:bg-guauway-primary-dark"
          >
            Publicar reporte
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {mascotas.map((mascota) => (
        <MascotaCard key={mascota.id} mascota={mascota} />
      ))}
    </div>
  );
}
