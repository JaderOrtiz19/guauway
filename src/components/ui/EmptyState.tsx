import type { ReactNode } from "react";
import { PawPrint } from "lucide-react";

interface EmptyStateProps {
  titulo: string;
  descripcion: string;
  accion?: ReactNode;
}

export function EmptyState({ titulo, descripcion, accion }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-guauway-primary/30 bg-white px-6 py-12 text-center">
      <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-guauway-primary-soft text-guauway-primary-dark">
        <PawPrint className="size-7" aria-hidden="true" />
      </span>
      <h2 className="text-lg font-semibold text-guauway-ink">{titulo}</h2>
      <p className="mt-1.5 max-w-md text-sm text-guauway-muted">{descripcion}</p>
      {accion ? <div className="mt-5">{accion}</div> : null}
    </div>
  );
}
