import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, PawPrint } from "lucide-react";
import { RUTAS } from "@/lib/constants";
import { etiquetaEspecie, formatearDistancia, formatearFechaRelativa } from "@/lib/format";
import { EstadoBadge } from "@/components/mascotas/EstadoBadge";
import type { MascotaCercana } from "@/types/domain";

interface MascotaCardProps {
  mascota: MascotaCercana;
  href?: string;
  prioridad?: boolean;
}

export function MascotaCard({ mascota, href, prioridad = false }: MascotaCardProps) {
  const destino =
    href ??
    `${mascota.estado === "perdida" ? RUTAS.perdidos : RUTAS.encontrados}?mascota=${mascota.id}`;
  const detalle = [mascota.raza, mascota.color].filter(Boolean).join(" · ");

  return (
    <article className="tarjeta group overflow-hidden transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-terracota/40 hover:shadow-[0_18px_34px_-26px_rgba(28,25,23,0.5)]">
      <Link
        href={destino}
        scroll={false}
        prefetch={false}
        className="block focus-visible:rounded-t-3xl"
        aria-label={`Ver reporte de ${mascota.nombre}, ${mascota.estado}`}
      >
        <div className="relative aspect-4/5 overflow-hidden bg-arena-oscuro sm:aspect-4/3">
          {mascota.foto_url ? (
            <Image
              src={mascota.foto_url}
              alt={`Foto de ${mascota.nombre}`}
              fill
              priority={prioridad}
              sizes="(max-width: 640px) 92vw, (max-width: 1280px) 45vw, 30vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-arena-oscuro text-terracota/60">
              <PawPrint className="size-14" strokeWidth={1.4} aria-hidden="true" />
              <span className="text-xs font-medium text-tinta-suave">
                {etiquetaEspecie(mascota.especie)} sin foto
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-1.5 p-3">
            <EstadoBadge
              estado={mascota.estado}
              urgente={mascota.urgente}
              resuelta={mascota.resuelta}
              flotante
            />
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-tinta/75 via-tinta/25 to-transparent px-3.5 pb-3 pt-8 text-xs font-medium text-white">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{mascota.ubicacion_texto}</span>
            </span>
            {typeof mascota.distancia_m === "number" ? (
              <span className="shrink-0 rounded-full bg-papel/92 px-2 py-0.5 font-semibold text-tinta">
                {formatearDistancia(mascota.distancia_m)}
              </span>
            ) : null}
          </div>
        </div>

        <div className="space-y-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-display text-xl font-semibold leading-tight text-tinta">
              {mascota.nombre}
            </h3>
            <span
              className="inline-flex shrink-0 items-center gap-1 pt-0.5 text-xs text-tinta-suave"
              suppressHydrationWarning
            >
              <Clock className="size-3.5" aria-hidden="true" />
              {formatearFechaRelativa(mascota.fecha_reporte)}
            </span>
          </div>

          <p className="text-sm text-tinta-suave">
            {detalle || etiquetaEspecie(mascota.especie)}
          </p>

          <p className="line-clamp-2 text-[0.8125rem] leading-relaxed text-tinta-suave/90">
            {mascota.descripcion}
          </p>

          <div className="flex items-center justify-between border-t border-borde pt-2.5 text-xs font-semibold text-terracota-oscuro">
            <span>{mascota.estado === "perdida" ? "Ayudar a encontrarla" : "Comprobar si es suya"}</span>
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </div>
        </div>
      </Link>
    </article>
  );
}
