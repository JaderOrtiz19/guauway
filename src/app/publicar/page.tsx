import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RUTAS } from "@/lib/constants";
import { crearClienteServidor } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { Cargando } from "@/components/ui/Cargando";
import { FormularioPublicar } from "@/components/publicar/FormularioPublicar";

export const metadata: Metadata = {
  title: "Publicar un reporte",
  description:
    "Publica una mascota perdida o encontrada con foto y ubicación exacta en GuauWay.",
};

async function ContenidoPublicar() {
  const supabase = await crearClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect(`${RUTAS.login}?next=${encodeURIComponent(RUTAS.publicar)}`);
  }

  return <FormularioPublicar userId={user.id} />;
}

export default function PaginaPublicar() {
  return (
    <div className="space-y-7">
      <PageHeader
        kicker="Ayuda a la comunidad"
        title="Publicar un reporte"
        description="Cuanta más información des, más fácil será que alguien reconozca a la mascota. Tu teléfono y correo nunca aparecen públicamente."
      />
      <Suspense fallback={<Cargando texto="Preparando el formulario…" />}>
        <ContenidoPublicar />
      </Suspense>
    </div>
  );
}
