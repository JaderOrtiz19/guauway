import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { RADIOS_REFUGIO_KM, SERVICIOS_REFUGIO } from "@/lib/constants";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Refugios",
  description: "Directorio de refugios, adoptantes y servicios de apoyo para mascotas en GuauWay.",
};

export default function PaginaRefugios() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Directorio colaborativo"
        title="Refugios y apoyo"
        description="Encuentra refugios cercanos y los servicios que ofrecen para mascotas perdidas o en adopción."
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-semibold text-guauway-ink">
          <ShieldCheck className="size-5 text-guauway-shelter" aria-hidden="true" />
          Servicios disponibles
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {SERVICIOS_REFUGIO.map((servicio) => (
            <span
              key={servicio}
              className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-guauway-shelter"
            >
              {servicio}
            </span>
          ))}
        </div>
        <p className="mt-5 text-sm text-guauway-muted">
          Radios de búsqueda previstos: {RADIOS_REFUGIO_KM.map((km) => `${km} km`).join(" · ")}.
          El directorio geolocalizado se conectará a PostGIS en la siguiente fase.
        </p>
      </section>
    </div>
  );
}
