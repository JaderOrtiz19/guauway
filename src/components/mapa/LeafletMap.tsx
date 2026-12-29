"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTheme } from "next-themes";
import { MAPA_CENTRO, MAPA_ZOOM, PALETA, PALETA_OSCURA, TILES_OSM } from "@/lib/constants";
import type { PuntoMapa } from "@/types/domain";

interface LeafletMapProps {
  puntos?: PuntoMapa[];
  puntoSeleccionadoId?: string | null;
  onPuntoClick?: (punto: PuntoMapa) => void;
  /** Modo selector: al tocar el mapa se coloca/mueve el punto exacto del reporte. */
  punto?: { lat: number; lng: number } | null;
  onPointChange?: (punto: { lat: number; lng: number }) => void;
  centro?: { lat: number; lng: number };
  zoom?: number;
  className?: string;
  scrollWheelZoom?: boolean;
}

function iconoPin({
  color,
  ink,
  glifo,
  activo = false,
  urgente = false,
}: {
  color: string;
  ink: string;
  glifo: "paw" | "heart" | "pin";
  activo?: boolean;
  urgente?: boolean;
}): L.DivIcon {
  const svg =
    glifo === "heart"
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8Z"/></svg>`
      : glifo === "paw"
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="4" r="1.6"/><circle cx="18" cy="8" r="1.6"/><circle cx="20" cy="16" r="1.6"/><path d="M9 10a5 5 0 0 1 7.4 4.4c0 2.5-2.1 4.6-4.6 4.6-1.3 0-2.3-.5-3.3-.5s-2 .5-3.3.5A4.5 4.5 0 0 1 2.5 14c0-2.2 1.7-4 3.8-4 1.1 0 2 .5 2.7 0Z"/></svg>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>`;

  return L.divIcon({
    className: `guauway-pin${activo ? " guauway-pin--activo" : ""}${urgente ? " guauway-pin--urgente" : ""}`,
    html: `<span class="guauway-pin-halo" style="background:${color}">${svg}</span>`,
    iconSize: [42, 42],
    iconAnchor: [21, 21],
  });
}

function colorPin(punto: PuntoMapa, oscuro: boolean): string {
  if (punto.resuelta) return oscuro ? "#7C746C" : "#8C8479";
  if (punto.urgente) return oscuro ? PALETA_OSCURA.ambar : PALETA.ambar;
  if (punto.estado === "encontrada") return oscuro ? PALETA_OSCURA.bosque : PALETA.bosque;
  return oscuro ? PALETA_OSCURA.terracota : PALETA.terracota;
}

export default function LeafletMap({
  puntos = [],
  puntoSeleccionadoId = null,
  onPuntoClick,
  punto = null,
  onPointChange,
  centro = MAPA_CENTRO,
  zoom = MAPA_ZOOM,
  className = "h-[60vh] min-h-80",
  scrollWheelZoom = false,
}: LeafletMapProps) {
  const { resolvedTheme } = useTheme();
  const oscuro = resolvedTheme === "dark";
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<L.Map | null>(null);
  const capaMarcadores = useRef<L.LayerGroup | null>(null);
  const capaSeleccion = useRef<L.LayerGroup | null>(null);
  const callbackPunto = useRef(onPuntoClick);
  const callbackUbicacion = useRef(onPointChange);

  useEffect(() => {
    callbackPunto.current = onPuntoClick;
    callbackUbicacion.current = onPointChange;
  }, [onPuntoClick, onPointChange]);

  useEffect(() => {
    if (!contenedor.current || mapa.current) return;

    const instancia = L.map(contenedor.current, {
      center: [centro.lat, centro.lng],
      zoom,
      scrollWheelZoom,
      zoomControl: false,
    });

    L.tileLayer(TILES_OSM.url, {
      attribution: TILES_OSM.attribution,
      maxZoom: 19,
    }).addTo(instancia);

    L.control.zoom({ position: "bottomright" }).addTo(instancia);
    capaMarcadores.current = L.layerGroup().addTo(instancia);
    capaSeleccion.current = L.layerGroup().addTo(instancia);
    mapa.current = instancia;

    const alTocarMapa = (evento: L.LeafletMouseEvent) => {
      callbackUbicacion.current?.({ lat: evento.latlng.lat, lng: evento.latlng.lng });
    };
    instancia.on("click", alTocarMapa);

    // Leaflet calcula tamaños al montar; un segundo invalidate resuelve contenedores dinámicos.
    const temporizador = setTimeout(() => instancia.invalidateSize(), 120);

    return () => {
      clearTimeout(temporizador);
      instancia.off("click", alTocarMapa);
      instancia.remove();
      mapa.current = null;
      capaMarcadores.current = null;
      capaSeleccion.current = null;
    };
    // Centro y zoom solo se aplican al crear la instancia; cambios posteriores usan setView.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollWheelZoom]);

  useEffect(() => {
    if (mapa.current) mapa.current.setView([centro.lat, centro.lng], zoom, { animate: false });
  }, [centro.lat, centro.lng, zoom]);

  useEffect(() => {
    const capa = capaMarcadores.current;
    if (!capa) return;
    capa.clearLayers();

    for (const punto of puntos) {
      const esSeleccionado = punto.id != null && punto.id === puntoSeleccionadoId;

      const marcador = L.marker([punto.lat, punto.lng], {
        icon: iconoPin({
          color: colorPin(punto, oscuro),
          ink: oscuro ? "#11100F" : "#FFFFFF",
          glifo: punto.estado === "encontrada" ? "heart" : "paw",
          activo: esSeleccionado,
          urgente: punto.urgente && !punto.resuelta,
        }),
        zIndexOffset: esSeleccionado ? 1000 : 0,
      });

      marcador.on("click", () => callbackPunto.current?.(punto));
      marcador.addTo(capa);
    }
  }, [puntos, puntoSeleccionadoId, oscuro]);

  useEffect(() => {
    const capa = capaSeleccion.current;
    if (!capa) return;
    capa.clearLayers();
    if (!punto) return;

    const marcador = L.marker([punto.lat, punto.lng], {
      icon: iconoPin({
        color: oscuro ? PALETA_OSCURA.terracota : PALETA.terracota,
        ink: oscuro ? "#11100F" : "#FFFFFF",
        glifo: "pin",
        activo: true,
      }),
      draggable: Boolean(onPointChange),
    });

    if (onPointChange) {
      marcador.on("dragend", () => {
        const posicion = marcador.getLatLng();
        callbackUbicacion.current?.({ lat: posicion.lat, lng: posicion.lng });
      });
    }

    marcador.addTo(capa);
  }, [punto, onPointChange, oscuro]);

  return (
    <div
      ref={contenedor}
      className={`guauway-map w-full overflow-hidden rounded-2xl border border-borde bg-superficie ${className}`}
      role="application"
      aria-label="Mapa de mascotas de GuauWay"
    />
  );
}
