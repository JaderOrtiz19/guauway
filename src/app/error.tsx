"use client";

import { useEffect } from "react";
import Link from "next/link";
import { PawPrint } from "lucide-react";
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
    <div className="tarjeta mx-auto max-w-lg space-y-4 p-8 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-terracota-suave text-terracota-texto">
        <PawPrint className="size-7" aria-hidden="true" />
      </span>
      <h1 className="text-display text-2xl font-semibold text-tinta">Algo salió mal</h1>
      <p className="text-sm leading-relaxed text-tinta-suave">
        No pudimos cargar esta sección de GuauWay. Inténtalo de nuevo o vuelve al inicio.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <button type="button" onClick={reset} className="boton-primario min-h-11">
          Reintentar
        </button>
        <Link href={RUTAS.inicio} className="boton-secundario min-h-11">
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
