"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Clock, MapPin, PawPrint } from "lucide-react";
import { RUTAS } from "@/lib/constants";
import { etiquetaEspecie, formatearDistancia, formatearFechaRelativa } from "@/lib/format";
import { EstadoBadge } from "@/components/mascotas/EstadoBadge";
import type { MascotaCercana } from "@/types/domain";

interface MascotaCardProps {
  mascota: MascotaCercana;
  href?: string;
  prioridad?: boolean;
  indice?: number;
}

export function MascotaCard({
  mascota,
  href,
  prioridad = false,
  indice = 0,
}: MascotaCardProps) {
  const reducirMovimiento = useReducedMotion();
  const destino =
    href ??
    `${mascota.estado === "perdida" ? RUTAS.perdidos : RUTAS.encontrados}?mascota=${mascota.id}`;
  const detalle = [mascota.raza, mascota.color].filter(Boolean).join(" · ");

  return (
    <motion.article
      initial={reducirMovimiento ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: reducirMovimiento ? 0 : 0.45,
        delay: reducirMovimiento ? 0 : Math.min(indice * 0.05, 0.2),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={reducirMovimiento ? undefined : { y: -4 }}
      className="tarjeta group overflow-hidden transition-[border-color,box-shadow] duration-200 hover:border-terracota/40 hover:shadow-[0_22px_42px_-26px_var(--gw-sombra-fuerte)]"
    >
      <Link
        href={destino}
        scroll={false}
        prefetch={false}
        className="block focus-visible:rounded-t-3xl"
        aria-label={`Ver reporte de ${mascota.nombre}, ${mascota.estado}`}
      >
        <div className="relative aspect-4/5 overflow-hidden bg-superficie sm:aspect-4/3">
          {mascota.foto_url ? (
            <Image
              src={mascota.foto_url}
              alt={`Foto de ${mascota.nombre}`}
              fill
              priority={prioridad}
              sizes="(max-width: 640px) 92vw, (max-width: 1280px) 45vw, 30vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-superficie text-terracota/70">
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

          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-[#14110F]/85 via-[#14110F]/35 to-transparent px-3.5 pb-3 pt-10 text-xs font-medium text-[#FAF7F2]">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{mascota.ubicacion_texto}</span>
            </span>
            {typeof mascota.distancia_m === "number" ? (
              <span className="shrink-0 rounded-full bg-cristal-fuerte px-2 py-0.5 font-semibold text-tinta backdrop-blur-md">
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

          <div className="flex items-center justify-between border-t border-borde pt-2.5 text-xs font-semibold text-terracota-texto">
            <span>{mascota.estado === "perdida" ? "Ayudar a encontrarla" : "Comprobar si es suya"}</span>
            <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
