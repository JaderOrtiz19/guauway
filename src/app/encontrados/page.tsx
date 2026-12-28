import { Suspense } from "react";
import type { Metadata } from "next";
import { ListadoMascotas } from "@/components/mascotas/ListadoMascotas";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Mascotas encontradas",
  description: "Revisa las mascotas encontradas reportadas por la comunidad en GuauWay.",
};

export default function PaginaEncontrados() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Comunidad"
        title="Mascotas encontradas"
        description="Si reconoces a alguna mascota, contacta a quien publicó el reporte para ayudarla a volver a casa."
      />

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-guauway-muted" role="status">
            Cargando reportes de GuauWay…
          </div>
        }
      >
        <ListadoMascotas estado="encontrada" />
      </Suspense>
    </div>
  );
}
