import { Suspense } from "react";
import type { Metadata } from "next";
import { crearClienteServidor } from "@/lib/supabase/server";
import { obtenerRefugios } from "@/lib/supabase/queries";
import { PageHeader } from "@/components/ui/PageHeader";
import { Cargando } from "@/components/ui/Cargando";
import { DirectorioRefugios } from "@/components/refugios/DirectorioRefugios";

export const metadata: Metadata = {
  title: "Refugios y apoyo",
  description:
    "Directorio de refugios verificados en Santa Marta con adopción, veterinaria, hospedaje temporal y donaciones.",
};

async function ContenidoRefugios() {
  const cliente = await crearClienteServidor();
  const refugios = await obtenerRefugios(cliente);
  return <DirectorioRefugios refugios={refugios} />;
}

export default function PaginaRefugios() {
  return (
    <div className="space-y-7">
      <PageHeader
        kicker="Directorio colaborativo"
        title="Refugios y apoyo"
        description="Organizaciones y hogares temporales que pueden ayudar con rescate, adopción, atención veterinaria y donaciones."
      />
      <Suspense fallback={<Cargando texto="Cargando refugios…" />}>
        <ContenidoRefugios />
      </Suspense>
    </div>
  );
}
