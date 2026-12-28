import type { Metadata } from "next";
import { MapLoader } from "@/components/mapa/MapLoader";
import { PageHeader } from "@/components/ui/PageHeader";
import { MAPA_CENTRO, MAPA_ZOOM, PALETA } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Mapa",
  description: "Explora en el mapa los reportes de mascotas perdidas y encontradas de GuauWay.",
};

export default function PaginaMapa() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Geolocalización con PostGIS"
        title="Mapa de GuauWay"
        description="Explora los reportes por cercanía sobre OpenStreetMap. Los marcadores se cargarán desde las consultas PostGIS en la siguiente fase."
      />

      <MapLoader centro={MAPA_CENTRO} zoom={MAPA_ZOOM} puntos={[]} />

      <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-xs font-medium text-guauway-ink">
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-full" style={{ backgroundColor: PALETA.urgente }} />
          Perdida / urgente
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-full" style={{ backgroundColor: PALETA.encontrado }} />
          Encontrada
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-full" style={{ backgroundColor: PALETA.primario }} />
          Reporte activo
        </span>
      </div>
    </div>
  );
}
