import Link from "next/link";
import { PawPrint } from "lucide-react";
import { RUTAS } from "@/lib/constants";

export default function NoEncontrada() {
  return (
    <div className="tarjeta mx-auto max-w-lg space-y-4 p-10 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-terracota-suave text-terracota-texto">
        <PawPrint className="size-7" aria-hidden="true" />
      </span>
      <h1 className="text-display text-2xl font-semibold text-tinta">Página no encontrada</h1>
      <p className="text-sm leading-relaxed text-tinta-suave">
        Esta ruta no existe en GuauWay. Quizá la mascota que buscas está en otra sección.
      </p>
      <Link href={RUTAS.inicio} className="boton-primario min-h-11">
        Volver al inicio
      </Link>
    </div>
  );
}
