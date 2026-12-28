"use client";

import { useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ModalDetalle } from "@/components/mascotas/ModalDetalle";
import type { MascotaCercana } from "@/types/domain";

/** Abre el modal cuando la URL incluye ?mascota=<id> (enlaces compartibles). */
export function DetalleMascotaUrl({
  mascota,
  usuarioId,
}: {
  mascota: MascotaCercana | null;
  usuarioId: string | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const idEnUrl = searchParams.get("mascota");

  const cerrar = useCallback(() => {
    const parametros = new URLSearchParams(searchParams.toString());
    parametros.delete("mascota");
    const consulta = parametros.toString();
    router.replace(consulta ? `?${consulta}` : window.location.pathname, { scroll: false });
  }, [router, searchParams]);

  if (!mascota || !idEnUrl || mascota.id !== idEnUrl) return null;

  return (
    <ModalDetalle
      mascota={mascota}
      usuarioId={usuarioId}
      onCerrar={cerrar}
      onActualizado={() => router.refresh()}
    />
  );
}
