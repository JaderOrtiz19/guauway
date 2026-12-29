import type { ReactNode } from "react";
import { PawPrint } from "lucide-react";

interface EmptyStateProps {
  titulo: string;
  descripcion: string;
  accion?: ReactNode;
}

export function EmptyState({ titulo, descripcion, accion }: EmptyStateProps) {
  return (
    <div className="tarjeta flex flex-col items-center justify-center border-dashed bg-papel px-6 py-14 text-center">
      <div className="relative mb-5 flex size-20 items-center justify-center">
        <span
          className="absolute inset-0 rounded-full border border-dashed border-terracota/35"
          aria-hidden="true"
        />
        <span className="flex size-14 items-center justify-center rounded-full bg-terracota-suave text-terracota-texto">
          <PawPrint className="size-7" strokeWidth={1.8} aria-hidden="true" />
        </span>
      </div>
      <h2 className="text-display text-xl font-semibold text-tinta">{titulo}</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-tinta-suave">{descripcion}</p>
      {accion ? <div className="mt-6">{accion}</div> : null}
    </div>
  );
}
