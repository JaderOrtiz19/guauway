import { Suspense } from "react";
import type { Metadata } from "next";
import { RUTAS } from "@/lib/constants";
import { PageHeader } from "@/components/ui/PageHeader";
import { RejillaCargando } from "@/components/ui/Cargando";
import { ExplorarMascotas } from "@/components/mascotas/ExplorarMascotas";

export const metadata: Metadata = {
  title: "Mascotas perdidas",
  description:
    "Explora reportes de mascotas perdidas cerca de ti y ayuda a reunirlas con su familia.",
};

export default function PaginaPerdidos({ searchParams }: PageProps<"/perdidos">) {
  return (
    <div className="space-y-7">
      <PageHeader
        kicker="Reportes activos"
        title="Mascotas perdidas"
        description="Cada reporte tiene foto, última ubicación conocida y un canal privado para enviar pistas a quien publicó."
      />
      <Suspense fallback={<RejillaCargando />}>
        <ExplorarMascotas
          searchParams={searchParams}
          estado="perdida"
          action={RUTAS.perdidos}
        />
      </Suspense>
    </div>
  );
}
