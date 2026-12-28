import { Suspense } from "react";
import type { Metadata } from "next";
import { RUTAS } from "@/lib/constants";
import { PageHeader } from "@/components/ui/PageHeader";
import { RejillaCargando } from "@/components/ui/Cargando";
import { ExplorarMascotas } from "@/components/mascotas/ExplorarMascotas";

export const metadata: Metadata = {
  title: "Mascotas encontradas",
  description:
    "Revisa mascotas encontradas recientemente y comprueba si alguna pertenece a tu familia.",
};

export default function PaginaEncontrados({ searchParams }: PageProps<"/encontrados">) {
  return (
    <div className="space-y-7">
      <PageHeader
        kicker="Hallazgos recientes"
        title="Mascotas encontradas"
        description="Si reconoces a alguna, envía un mensaje privado con detalles que ayuden a confirmar que es tuya."
      />
      <Suspense fallback={<RejillaCargando />}>
        <ExplorarMascotas
          searchParams={searchParams}
          estado="encontrada"
          action={RUTAS.encontrados}
        />
      </Suspense>
    </div>
  );
}
