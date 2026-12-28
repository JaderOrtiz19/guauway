import { Suspense } from "react";
import type { Metadata } from "next";
import { FilterSidebar } from "@/components/layout/FilterSidebar";
import { ListadoMascotas } from "@/components/mascotas/ListadoMascotas";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Mascotas perdidas",
  description: "Consulta y filtra los reportes de mascotas perdidas en GuauWay.",
};

export default function PaginaPerdidos() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reportes activos"
        title="Mascotas perdidas"
        description="Busca por especie, distancia y fecha. Cada reporte incluye la ubicación donde se vio por última vez a la mascota."
      />

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <FilterSidebar action="/perdidos" />
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-guauway-muted" role="status">
              Cargando reportes de GuauWay…
            </div>
          }
        >
          <ListadoMascotas estado="perdida" />
        </Suspense>
      </div>
    </div>
  );
}
