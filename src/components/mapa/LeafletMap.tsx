"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MAPA_CENTRO, MAPA_ZOOM, PALETA } from "@/lib/constants";
import type { PuntoMapa } from "@/types/domain";

interface LeafletMapProps {
  puntos?: PuntoMapa[];
  centro?: { lat: number; lng: number };
  zoom?: number;
  className?: string;
}

function iconoPin(color: string): L.DivIcon {
  // HTML estático: ningún dato del usuario se interpola aquí.
  return L.divIcon({
    className: "guauway-pin",
    html: `<span style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;background:${color};border:3px solid #ffffff;box-shadow:0 2px 8px rgba(15,23,42,.35)"><span style="width:8px;height:8px;border-radius:9999px;background:#ffffff"></span></span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

export default function LeafletMap({
  puntos = [],
  centro = MAPA_CENTRO,
  zoom = MAPA_ZOOM,
  className = "h-[60vh] min-h-80",
}: LeafletMapProps) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<L.Map | null>(null);
  const capaMarcadores = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!contenedor.current || mapa.current) return;

    const instancia = L.map(contenedor.current, {
      center: [centro.lat, centro.lng],
      zoom,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(instancia);

    capaMarcadores.current = L.layerGroup().addTo(instancia);
    mapa.current = instancia;

    return () => {
      instancia.remove();
      mapa.current = null;
      capaMarcadores.current = null;
    };
  }, [centro.lat, centro.lng, zoom]);

  useEffect(() => {
    const capa = capaMarcadores.current;
    if (!capa) return;
    capa.clearLayers();

    for (const punto of puntos) {
      const color = punto.urgente
        ? PALETA.urgente
        : punto.estado === "encontrada"
          ? PALETA.encontrado
          : PALETA.primario;

      const marcador = L.marker([punto.lat, punto.lng], { icon: iconoPin(color) });

      if (punto.etiqueta) {
        const contenido = document.createElement("div");
        contenido.className = "guauway-popup";
        const titulo = document.createElement("strong");
        titulo.textContent = punto.etiqueta;
        contenido.append(titulo);
        marcador.bindPopup(contenido);
      }

      marcador.addTo(capa);
    }
  }, [puntos]);

  return (
    <div
      ref={contenedor}
      className={`guauway-map w-full overflow-hidden rounded-2xl border border-slate-200 bg-guauway-primary-soft ${className}`}
      role="application"
      aria-label="Mapa de mascotas de GuauWay"
    />
  );
}
