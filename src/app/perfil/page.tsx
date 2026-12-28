import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RUTAS } from "@/lib/constants";
import { crearClienteServidor } from "@/lib/supabase/server";
import {
  obtenerMensajesRecibidos,
  obtenerMisMascotas,
  obtenerNotificaciones,
  obtenerPerfil,
} from "@/lib/supabase/queries";
import { PageHeader } from "@/components/ui/PageHeader";
import { Cargando } from "@/components/ui/Cargando";
import { PanelPerfil } from "@/components/perfil/PanelPerfil";

export const metadata: Metadata = {
  title: "Mi perfil",
  description: "Gestiona tus reportes, mensajes, notificaciones y datos de cuenta.",
};

async function ContenidoPerfil() {
  const supabase = await crearClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect(`${RUTAS.login}?next=${encodeURIComponent(RUTAS.perfil)}`);
  }

  const [perfil, mascotas, notificaciones] = await Promise.all([
    obtenerPerfil(supabase, user.id),
    obtenerMisMascotas(supabase, user.id),
    obtenerNotificaciones(supabase, user.id),
  ]);

  const mensajes = await obtenerMensajesRecibidos(
    supabase,
    mascotas.map((m) => m.id),
  );

  return (
    <PanelPerfil
      perfil={
        perfil ?? {
          id: user.id,
          nombre: user.user_metadata?.nombre || user.email?.split("@")[0] || "Usuario GuauWay",
          telefono: null,
          direccion: null,
          avatar_url: null,
          created_at: user.created_at,
          updated_at: user.created_at,
        }
      }
      email={user.email ?? ""}
      mascotas={mascotas}
      notificaciones={notificaciones}
      mensajes={mensajes}
    />
  );
}

export default function PaginaPerfil() {
  return (
    <div className="space-y-7">
      <PageHeader
        kicker="Tu espacio"
        title="Mi perfil"
        description="Sigue tus publicaciones, responde mensajes privados y mantén tus datos al día."
      />
      <Suspense fallback={<Cargando texto="Cargando tu perfil…" />}>
        <ContenidoPerfil />
      </Suspense>
    </div>
  );
}
