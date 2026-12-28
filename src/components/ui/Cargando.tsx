import { LoaderCircle } from "lucide-react";

export function Cargando({
  texto = "Cargando GuauWay…",
  className = "min-h-64",
}: {
  texto?: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center gap-3 text-sm font-medium text-tinta-suave ${className}`}
      role="status"
      aria-live="polite"
    >
      <LoaderCircle className="size-5 animate-spin text-terracota" aria-hidden="true" />
      {texto}
    </div>
  );
}

export function RejillaCargando({ tarjetas = 6 }: { tarjetas?: number }) {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      role="status"
      aria-label="Cargando reportes"
    >
      {Array.from({ length: tarjetas }, (_, indice) => (
        <div key={indice} className="tarjeta overflow-hidden">
          <div className="aspect-4/3 animate-pulse bg-arena-oscuro" />
          <div className="space-y-3 p-4">
            <div className="h-5 w-2/3 animate-pulse rounded-lg bg-arena-oscuro" />
            <div className="h-3.5 w-1/2 animate-pulse rounded-lg bg-arena-oscuro" />
            <div className="h-3.5 w-full animate-pulse rounded-lg bg-arena-oscuro" />
          </div>
        </div>
      ))}
    </div>
  );
}
