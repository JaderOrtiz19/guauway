import { AlertTriangle, Check, Heart, Search } from "lucide-react";
import { etiquetaEstado } from "@/lib/format";
import type { EstadoMascota } from "@/types/domain";

interface EstadoBadgeProps {
  estado: EstadoMascota;
  urgente?: boolean;
  resuelta?: boolean;
  flotante?: boolean;
}

export function EstadoBadge({
  estado,
  urgente = false,
  resuelta = false,
  flotante = false,
}: EstadoBadgeProps) {
  const base = flotante
    ? "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ring-1 ring-white/25 backdrop-blur-md"
    : "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold";

  if (resuelta) {
    return (
      <span className={`${base} bg-bosque-cta text-on-bosque`}>
        <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
        Reunida
      </span>
    );
  }

  return (
    <>
      <span
        className={`${base} ${
          estado === "perdida"
            ? "bg-terracota-cta text-on-terracota"
            : "bg-bosque-cta text-on-bosque"
        }`}
      >
        {estado === "perdida" ? (
          <Search className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
        ) : (
          <Heart className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
        )}
        {etiquetaEstado(estado)}
      </span>
      {urgente ? (
        <span className={`${base} badge-pulso relative bg-ambar-cta text-on-ambar`}>
          <AlertTriangle className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
          Urgente
        </span>
      ) : null}
    </>
  );
}
