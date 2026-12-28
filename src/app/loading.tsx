import { LoaderCircle } from "lucide-react";

export default function Cargando() {
  return (
    <div className="flex min-h-64 items-center justify-center gap-3 text-sm font-medium text-guauway-muted" role="status">
      <LoaderCircle className="size-5 animate-spin text-guauway-primary" aria-hidden="true" />
      Cargando GuauWay…
    </div>
  );
}
