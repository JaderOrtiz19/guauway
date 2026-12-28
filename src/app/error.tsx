"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RUTAS } from "@/lib/constants";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("GuauWay: error de interfaz", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <h1 className="text-xl font-bold text-guauway-ink">Algo salió mal</h1>
      <p className="text-sm text-guauway-muted">
        No pudimos cargar esta sección de GuauWay. Inténtalo de nuevo o vuelve al inicio.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={reset}
          className="min-h-11 rounded-xl bg-guauway-primary px-5 text-sm font-semibold text-white hover:bg-guauway-primary-dark"
        >
          Reintentar
        </button>
        <Link
          href={RUTAS.inicio}
          className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 px-5 text-sm font-semibold text-guauway-ink hover:bg-slate-100"
        >
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
