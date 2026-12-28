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
    ? "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur-sm"
    : "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold";

  if (resuelta) {
    return (
      <span className={`${base} bg-bosque text-white`}>
        <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
        Reunida
      </span>
    );
  }

  return (
    <>
      <span
        className={`${base} ${
          estado === "perdida" ? "bg-terracota text-white" : "bg-bosque text-white"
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
        <span className={`${base} border border-ambar/30 bg-ambar text-white`}>
          <AlertTriangle className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
          Urgente
        </span>
      ) : null}
    </>
  );
}
