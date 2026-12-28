import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Cargando } from "@/components/ui/Cargando";
import { FormularioAuth } from "@/components/auth/FormularioAuth";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description:
    "Accede a tu cuenta de GuauWay para publicar reportes y gestionar tus mascotas.",
};

export default function PaginaLogin() {
  return (
    <div className="mx-auto max-w-md space-y-7 py-4">
      <PageHeader
        kicker="Tu cuenta GuauWay"
        title="Cada reencuentro empieza aquí"
        description="Crea una cuenta o entra para publicar reportes, responder mensajes y mantener tu perfil al día."
      />
      <Suspense fallback={<Cargando texto="Preparando acceso…" />}>
        <FormularioAuth />
      </Suspense>
    </div>
  );
}
