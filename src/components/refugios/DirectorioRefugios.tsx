"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { MAPA_CENTRO, RADIOS_REFUGIO_KM, SERVICIOS_REFUGIO } from "@/lib/constants";
import { coordenadasDeEwkt, distanciaHaversine, formatearDistancia } from "@/lib/format";
import { MapLoader } from "@/components/mapa/MapLoader";
import { EmptyState } from "@/components/ui/EmptyState";
import type { PuntoMapa, Refugio } from "@/types/domain";

type RefugioCercano = Refugio & {
  distancia_m: number | null;
  coords: { lat: number; lng: number } | null;
};

export function DirectorioRefugios({ refugios }: { refugios: Refugio[] }) {
  const [servicio, setServicio] = useState<string | "todos">("todos");
  const [radioKm, setRadioKm] = useState<number>(20);
  const [q, setQ] = useState("");
  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(null);

  const conDistancia: RefugioCercano[] = useMemo(
    () =>
      refugios
        .map((refugio) => {
          const coords = coordenadasDeEwkt(refugio.ubicacion);
          return {
            ...refugio,
            coords,
            distancia_m: coords ? distanciaHaversine(MAPA_CENTRO, coords) : null,
          };
        })
        .sort((a, b) => (a.distancia_m ?? Infinity) - (b.distancia_m ?? Infinity)),
    [refugios],
  );

  const filtrados = useMemo(
    () =>
      conDistancia.filter((refugio) => {
        if (servicio !== "todos" && !refugio.servicios.includes(servicio)) return false;
        if (refugio.distancia_m != null && refugio.distancia_m > radioKm * 1000) return false;
        const texto = q.trim().toLowerCase();
        if (!texto) return true;
        return (
          refugio.nombre.toLowerCase().includes(texto) ||
          refugio.direccion.toLowerCase().includes(texto) ||
          (refugio.descripcion ?? "").toLowerCase().includes(texto) ||
          refugio.servicios.some((s) => s.toLowerCase().includes(texto))
        );
      }),
    [conDistancia, servicio, radioKm, q],
  );

  const puntos: PuntoMapa[] = useMemo(
    () =>
      filtrados.flatMap((refugio) =>
        refugio.coords
          ? [
              {
                id: refugio.id,
                lat: refugio.coords.lat,
                lng: refugio.coords.lng,
                estado: "encontrada" as const,
                etiqueta: refugio.nombre,
              },
            ]
          : [],
      ),
    [filtrados],
  );

  return (
    <div className="space-y-6">
      <section className="tarjeta space-y-5 p-4 sm:p-6" aria-label="Filtros de refugios">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-tinta">
            <SlidersHorizontal className="size-4 text-terracota" aria-hidden="true" />
            Encuentra apoyo cerca de ti
          </p>
          <p className="text-xs font-medium text-tinta-suave" aria-live="polite">
            {filtrados.length} {filtrados.length === 1 ? "refugio" : "refugios"} · desde Santa Marta
          </p>
        </div>

        <div className="relative">
          <label htmlFor="buscar-refugios" className="sr-only">
            Buscar refugio por nombre, dirección o servicio
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-tinta-suave"
            aria-hidden="true"
          />
          <input
            id="buscar-refugios"
            type="search"
            value={q}
            onChange={(evento) => setQ(evento.target.value)}
            placeholder="Busca por nombre, barrio o servicio…"
            className="campo pl-10"
          />
        </div>

        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Filtrar por servicio</legend>
          <BotonServicio
            activo={servicio === "todos"}
            onClick={() => setServicio("todos")}
            etiqueta="Todos los servicios"
          />
          {SERVICIOS_REFUGIO.map((item) => (
            <BotonServicio
              key={item}
              activo={servicio === item}
              onClick={() => setServicio(item)}
              etiqueta={item}
            />
          ))}
        </fieldset>

        <div className="flex flex-wrap items-center gap-2 border-t border-borde pt-4">
          <span className="text-xs font-semibold text-tinta-suave">Distancia:</span>
          {RADIOS_REFUGIO_KM.map((km) => (
            <button
              key={km}
              type="button"
              aria-pressed={radioKm === km}
              onClick={() => setRadioKm(km)}
              className={`min-h-9 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                radioKm === km
                  ? "bg-bosque-cta text-on-bosque"
                  : "bg-arena text-tinta-suave hover:text-tinta"
              }`}
            >
              Hasta {km} km
            </button>
          ))}
        </div>
      </section>

      <div className="overflow-hidden rounded-3xl border border-borde bg-arena-oscuro">
        <MapLoader
          centro={MAPA_CENTRO}
          zoom={12}
          puntos={puntos}
          puntoSeleccionadoId={seleccionadoId}
          onPuntoClick={(punto) => setSeleccionadoId(punto.id ?? null)}
          scrollWheelZoom
          className="h-72 min-h-72 rounded-none border-0 sm:h-80"
        />
      </div>

      {filtrados.length === 0 ? (
        <EmptyState
          titulo="No hay refugios con estos filtros"
          descripcion="Amplía el radio de búsqueda o selecciona otro servicio para ver más opciones."
          accion={
            <button
              type="button"
              onClick={() => {
                setServicio("todos");
                setRadioKm(20);
                setQ("");
              }}
              className="boton-secundario min-h-11"
            >
              Mostrar todos los refugios
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtrados.map((refugio) => (
            <article
              key={refugio.id}
              onMouseEnter={() => setSeleccionadoId(refugio.id)}
              className={`tarjeta flex flex-col gap-3 p-5 transition-[border-color,box-shadow] ${
                seleccionadoId === refugio.id
                  ? "border-bosque/60 shadow-[0_18px_34px_-26px_rgba(30,107,82,0.6)]"
                  : "hover:border-bosque/40"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-bosque-suave text-bosque">
                    <ShieldCheck className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-display text-xl font-semibold leading-tight text-tinta">
                      {refugio.nombre}
                    </h2>
                    {refugio.verificado ? (
                      <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-bosque">
                        <BadgeCheck className="size-3.5" aria-hidden="true" />
                        Verificado
                      </p>
                    ) : null}
                  </div>
                </div>
                {refugio.distancia_m != null ? (
                  <span className="shrink-0 rounded-full bg-arena px-2.5 py-1 text-xs font-semibold text-tinta-suave">
                    {formatearDistancia(refugio.distancia_m)}
                  </span>
                ) : null}
              </div>

              {refugio.descripcion ? (
                <p className="text-sm leading-relaxed text-tinta-suave">
                  {refugio.descripcion}
                </p>
              ) : null}

              <p className="flex items-start gap-1.5 text-xs font-medium text-tinta">
                <MapPin className="mt-0.5 size-4 shrink-0 text-terracota" aria-hidden="true" />
                {refugio.direccion}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {refugio.servicios.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-arena px-2.5 py-1 text-[11px] font-semibold text-tinta-suave"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <div className="mt-auto space-y-2 border-t border-borde pt-3 text-xs">
                {refugio.telefono ? (
                  <a
                    href={`tel:${refugio.telefono.replace(/\s+/g, "")}`}
                    className="flex items-center gap-2 font-medium text-tinta hover:text-terracota-oscuro"
                  >
                    <Phone className="size-3.5 text-bosque" aria-hidden="true" />
                    {refugio.telefono}
                  </a>
                ) : null}
                {refugio.email ? (
                  <a
                    href={`mailto:${refugio.email}`}
                    className="flex items-center gap-2 font-medium text-tinta hover:text-terracota-oscuro"
                  >
                    <Mail className="size-3.5 text-bosque" aria-hidden="true" />
                    {refugio.email}
                  </a>
                ) : null}
                {refugio.sitio_web ? (
                  <a
                    href={refugio.sitio_web}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 font-medium text-tinta hover:text-terracota-oscuro"
                  >
                    <Globe className="size-3.5 text-bosque" aria-hidden="true" />
                    Sitio web
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                ) : null}
                {refugio.coords ? (
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${refugio.coords.lat},${refugio.coords.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-terracota-oscuro hover:underline"
                  >
                    <Navigation className="size-3.5" aria-hidden="true" />
                    Cómo llegar
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function BotonServicio({
  activo,
  onClick,
  etiqueta,
}: {
  activo: boolean;
  onClick: () => void;
  etiqueta: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={`min-h-10 rounded-full border px-4 text-sm font-medium transition-colors ${
        activo
          ? "border-bosque bg-bosque-cta text-on-bosque"
          : "border-borde bg-arena text-tinta-suave hover:text-tinta"
      }`}
    >
      {etiqueta}
    </button>
  );
}
