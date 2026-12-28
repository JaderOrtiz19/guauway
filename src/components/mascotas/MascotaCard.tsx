import Image from "next/image";
import { MapPin, PawPrint } from "lucide-react";
import { etiquetaEstado, formatearDistancia, formatearFechaRelativa } from "@/lib/format";
import type { MascotaCercana } from "@/types/domain";

export function MascotaCard({ mascota }: { mascota: MascotaCercana }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-4/3 bg-guauway-primary-soft">
        {mascota.foto_url ? (
          <Image
            src={mascota.foto_url}
            alt={`Foto de ${mascota.nombre}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-guauway-primary/60">
            <PawPrint className="size-12" aria-hidden="true" />
          </div>
        )}
        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold text-white ${
            mascota.estado === "perdida" ? "bg-guauway-urgent" : "bg-guauway-found"
          }`}
        >
          {etiquetaEstado(mascota.estado)}
        </span>
        {mascota.urgente ? (
          <span className="absolute right-3 top-3 rounded-full bg-guauway-shelter px-3 py-1 text-xs font-semibold text-white">
            Urgente
          </span>
        ) : null}
      </div>

      <div className="space-y-2 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-guauway-ink">{mascota.nombre}</h3>
          <span className="text-xs text-guauway-muted">
            {formatearFechaRelativa(mascota.fecha_reporte)}
          </span>
        </div>
        <p className="text-sm text-guauway-muted">
          {[mascota.raza, mascota.color].filter(Boolean).join(" · ") || mascota.especie}
        </p>
        <p className="flex items-center gap-1.5 text-xs text-guauway-ink">
          <MapPin className="size-3.5 shrink-0 text-guauway-primary-dark" aria-hidden="true" />
          <span className="truncate">{mascota.ubicacion_texto}</span>
        </p>
        {typeof mascota.distancia_m === "number" ? (
          <p className="text-xs font-medium text-guauway-primary-dark">
            A {formatearDistancia(mascota.distancia_m)}
          </p>
        ) : null}
      </div>
    </article>
  );
}
