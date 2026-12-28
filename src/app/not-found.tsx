import Link from "next/link";
import { PawPrint } from "lucide-react";
import { RUTAS } from "@/lib/constants";

export default function NoEncontrada() {
  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
      <PawPrint className="mx-auto size-10 text-guauway-primary" aria-hidden="true" />
      <h1 className="text-xl font-bold text-guauway-ink">Página no encontrada</h1>
      <p className="text-sm text-guauway-muted">
        Esta ruta no existe en GuauWay. Quizá la mascota que buscas está en otra sección.
      </p>
      <Link
        href={RUTAS.inicio}
        className="inline-flex min-h-11 items-center rounded-xl bg-guauway-primary px-5 text-sm font-semibold text-white hover:bg-guauway-primary-dark"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
