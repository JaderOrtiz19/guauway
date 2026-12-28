import { Suspense } from "react";
import type { Metadata } from "next";
import { MAPA_CENTRO } from "@/lib/constants";
import { crearClienteServidor } from "@/lib/supabase/server";
import {
  obtenerMascotaPorId,
  obtenerMascotasCercanas,
} from "@/lib/supabase/queries";
import { PageHeader } from "@/components/ui/PageHeader";
import { Cargando } from "@/components/ui/Cargando";
import { MapaExplorador } from "@/components/mapa/MapaExplorador";
import { DetalleMascotaUrl } from "@/components/mascotas/DetalleMascotaUrl";

export const metadata: Metadata = {
  title: "Mapa de reportes",
  description:
    "Explora mascotas perdidas y encontradas geolocalizadas en Santa Marta y alrededores.",
};

async function ContenidoMapa({
  searchParams,
}: Pick<PageProps<"/mapa">, "searchParams">) {
  const params = await searchParams;
  const idDetalle = Array.isArray(params.mascota) ? params.mascota[0] : params.mascota;
  const cliente = await crearClienteServidor();

  const [{ data: sesion }, mascotas] = await Promise.all([
    cliente.auth.getUser(),
    obtenerMascotasCercanas(cliente, {
      lat: MAPA_CENTRO.lat,
      lng: MAPA_CENTRO.lng,
      radioKm: 50,
      limite: 100,
    }),
  ]);

  const mascotaDetalle = idDetalle
    ? (mascotas.find((m) => m.id === idDetalle) ??
      (await obtenerMascotaPorId(cliente, idDetalle).catch(() => null)))
    : null;

  return (
    <>
      <MapaExplorador mascotas={mascotas} usuarioId={sesion.user?.id ?? null} />
      <Suspense fallback={null}>
        <DetalleMascotaUrl
          mascota={mascotaDetalle}
          usuarioId={sesion.user?.id ?? null}
        />
      </Suspense>
    </>
  );
}

export default function PaginaMapa({ searchParams }: PageProps<"/mapa">) {
  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Explora por cercanía"
        title="Mapa de GuauWay"
        description="Toca un marcador para ver la foto y el lugar del reporte, o filtra por estado, especie y urgencia."
      />
      <Suspense fallback={<Cargando texto="Cargando el mapa de reportes…" className="min-h-96" />}>
        <ContenidoMapa searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
