"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Heart,
  MapPin,
  PawPrint,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ESPECIES, MAPA_CENTRO } from "@/lib/constants";
import { etiquetaEspecie, formatearDistancia } from "@/lib/format";
import { useRealtimeRefresh } from "@/lib/supabase/realtime";
import { MapLoader } from "@/components/mapa/MapLoader";
import { EstadoBadge } from "@/components/mascotas/EstadoBadge";
import { ModalDetalle } from "@/components/mascotas/ModalDetalle";
import type { Especie, EstadoMascota, MascotaCercana, PuntoMapa } from "@/types/domain";

type FiltroEstado = "todos" | EstadoMascota;

export function MapaExplorador({
  mascotas,
  usuarioId,
}: {
  mascotas: MascotaCercana[];
  usuarioId: string | null;
}) {
  useRealtimeRefresh();
  const reducirMovimiento = useReducedMotion();

  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("todos");
  const [filtroEspecie, setFiltroEspecie] = useState<Especie | "todas">("todas");
  const [soloUrgentes, setSoloUrgentes] = useState(false);
  const [incluirResueltas, setIncluirResueltas] = useState(false);
  const [seleccionadaId, setSeleccionadaId] = useState<string | null>(null);
  const [abrirDetalle, setAbrirDetalle] = useState(false);

  const filtradas = useMemo(
    () =>
      mascotas.filter((mascota) => {
        if (!incluirResueltas && mascota.resuelta) return false;
        if (filtroEstado !== "todos" && mascota.estado !== filtroEstado) return false;
        if (filtroEspecie !== "todas" && mascota.especie !== filtroEspecie) return false;
        if (soloUrgentes && !mascota.urgente) return false;
        return true;
      }),
    [mascotas, filtroEstado, filtroEspecie, soloUrgentes, incluirResueltas],
  );

  const puntos: PuntoMapa[] = useMemo(
    () =>
      filtradas.map((mascota) => ({
        id: mascota.id,
        lat: mascota.latitud,
        lng: mascota.longitud,
        estado: mascota.estado,
        urgente: mascota.urgente,
        resuelta: mascota.resuelta,
        foto_url: mascota.foto_url,
      })),
    [filtradas],
  );

  const seleccionada = filtradas.find((m) => m.id === seleccionadaId) ?? null;

  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-[1.75rem] border border-borde bg-superficie shadow-[0_24px_60px_-40px_var(--gw-sombra-fuerte)]">
        <MapLoader
          centro={MAPA_CENTRO}
          zoom={13}
          puntos={puntos}
          puntoSeleccionadoId={seleccionadaId}
          onPuntoClick={(punto) => setSeleccionadaId(punto.id ?? null)}
          scrollWheelZoom
          className="h-[calc(100dvh-11.5rem)] min-h-[26rem] rounded-none border-0 sm:h-[calc(100dvh-10.5rem)]"
        />

        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-col gap-2 sm:inset-x-4 sm:top-4">
          <div className="borde-luz pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border border-borde-fuerte bg-cristal-fuerte p-2.5 shadow-[0_14px_34px_-18px_var(--gw-sombra-fuerte)] backdrop-blur-md">
            <span className="inline-flex items-center gap-1.5 px-1.5 text-xs font-semibold text-tinta-suave">
              <SlidersHorizontal className="size-3.5 text-terracota" aria-hidden="true" />
              <span className="hidden sm:inline">Filtrar</span>
            </span>

            <div className="flex flex-wrap gap-1">
              {(
                [
                  ["todos", "Todos"],
                  ["perdida", "Perdidos"],
                  ["encontrada", "Encontrados"],
                ] as const
              ).map(([valor, etiqueta]) => (
                <button
                  key={valor}
                  type="button"
                  aria-pressed={filtroEstado === valor}
                  onClick={() => setFiltroEstado(valor)}
                  className={`min-h-9 rounded-full px-3 text-xs font-semibold transition-colors ${
                    filtroEstado === valor
                      ? "bg-terracota-cta text-on-terracota"
                      : "bg-arena/80 text-tinta-suave hover:text-tinta"
                  }`}
                >
                  {etiqueta}
                </button>
              ))}
            </div>

            <select
              aria-label="Filtrar por especie"
              value={filtroEspecie}
              onChange={(evento) => setFiltroEspecie(evento.target.value as Especie | "todas")}
              className="min-h-9 rounded-full border border-borde bg-papel/90 px-3 text-xs font-semibold text-tinta backdrop-blur-sm"
            >
              <option value="todas">Todas las especies</option>
              {ESPECIES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            <button
              type="button"
              aria-pressed={soloUrgentes}
              onClick={() => setSoloUrgentes((valor) => !valor)}
              className={`inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-xs font-semibold transition-colors ${
                soloUrgentes
                  ? "bg-ambar-cta text-on-ambar"
                  : "bg-arena/80 text-tinta-suave hover:text-tinta"
              }`}
            >
              <PawPrint className="size-3.5" aria-hidden="true" />
              Urgentes
            </button>

            <button
              type="button"
              aria-pressed={incluirResueltas}
              onClick={() => setIncluirResueltas((valor) => !valor)}
              className={`inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-xs font-semibold transition-colors ${
                incluirResueltas
                  ? "bg-bosque-cta text-on-bosque"
                  : "bg-arena/80 text-tinta-suave hover:text-tinta"
              }`}
            >
              <Check className="size-3.5" aria-hidden="true" />
              Reunidas
            </button>
          </div>

          <div className="pointer-events-auto self-start rounded-full border border-borde-fuerte bg-cristal-fuerte px-3 py-1.5 text-xs font-semibold text-tinta shadow-sm backdrop-blur-md">
            {filtradas.length} {filtradas.length === 1 ? "reporte" : "reportes"} en el mapa
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-4 left-4 z-20 hidden flex-wrap gap-3 rounded-full border border-borde-fuerte bg-cristal-fuerte px-4 py-2 text-[11px] font-semibold text-tinta shadow-sm backdrop-blur-md sm:flex">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-terracota ring-1 ring-borde-fuerte" />
            Perdida
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-bosque ring-1 ring-borde-fuerte" />
            Encontrada
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-ambar ring-1 ring-borde-fuerte" />
            Urgente
          </span>
        </div>

        <AnimatePresence>
          {seleccionada ? (
            <motion.div
              key={seleccionada.id}
              initial={reducirMovimiento ? { opacity: 0 } : { opacity: 0, y: 26, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducirMovimiento ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
              transition={{
                duration: reducirMovimiento ? 0 : 0.32,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute inset-x-3 bottom-3 z-30 sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-80"
            >
              <div className="tarjeta borde-luz overflow-hidden shadow-[0_22px_48px_-18px_var(--gw-sombra-fuerte)] backdrop-blur-xl">
                <div className="flex gap-3 p-3">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-superficie">
                    {seleccionada.foto_url ? (
                      <Image
                        src={seleccionada.foto_url}
                        alt={`Foto de ${seleccionada.nombre}`}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-terracota/60">
                        <PawPrint className="size-8" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-1">
                      <h3 className="text-display text-lg font-semibold leading-tight text-tinta">
                        {seleccionada.nombre}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setSeleccionadaId(null)}
                        aria-label="Cerrar vista previa"
                        className="flex size-7 shrink-0 items-center justify-center rounded-full text-tinta-suave transition-colors hover:bg-superficie hover:text-tinta"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <EstadoBadge
                        estado={seleccionada.estado}
                        urgente={seleccionada.urgente}
                        resuelta={seleccionada.resuelta}
                      />
                    </div>
                    <p className="flex items-center gap-1 truncate text-xs text-tinta-suave">
                      <MapPin className="size-3.5 shrink-0 text-terracota" aria-hidden="true" />
                      <span className="truncate">{seleccionada.ubicacion_texto}</span>
                    </p>
                    <p className="text-[11px] font-medium text-tinta-suave">
                      {etiquetaEspecie(seleccionada.especie)}
                      {typeof seleccionada.distancia_m === "number"
                        ? ` · ${formatearDistancia(seleccionada.distancia_m)}`
                        : ""}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAbrirDetalle(true)}
                  className="flex min-h-10 w-full items-center justify-center gap-1.5 border-t border-borde bg-superficie px-3 text-xs font-semibold text-terracota-texto transition-colors hover:bg-terracota-suave"
                >
                  {seleccionada.estado === "perdida" ? "Ver reporte y ayudar" : "Comprobar si es mía"}
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {filtradas.length === 0 ? (
        <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-borde bg-papel px-4 py-4 text-sm text-tinta-suave">
          <Heart className="size-4 text-terracota" aria-hidden="true" />
          No hay reportes con estos filtros. Prueba quitando alguno.
        </div>
      ) : null}

      {abrirDetalle && seleccionada ? (
        <ModalDetalle
          mascota={seleccionada}
          usuarioId={usuarioId}
          onCerrar={() => setAbrirDetalle(false)}
          onActualizado={() => setSeleccionadaId(null)}
        />
      ) : null}
    </div>
  );
}
