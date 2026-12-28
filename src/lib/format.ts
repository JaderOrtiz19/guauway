import { PALETA } from "@/lib/constants";
import type { Especie, EstadoMascota } from "@/types/domain";

export function formatearDistancia(metros: number): string {
  if (metros < 1000) return `${Math.round(metros)} m`;
  return `${(metros / 1000).toFixed(1).replace(".", ",")} km`;
}

export function formatearFechaRelativa(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "Fecha desconocida";

  const minutos = Math.round((Date.now() - fecha.getTime()) / 60000);
  if (minutos < 1) return "Hace un momento";
  if (minutos < 60) return `Hace ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `Hace ${horas} h`;
  const dias = Math.round(horas / 24);
  if (dias === 1) return "Ayer";
  if (dias < 30) return `Hace ${dias} días`;

  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(fecha);
}

export function etiquetaEstado(estado: EstadoMascota): string {
  return estado === "perdida" ? "Perdida" : "Encontrada";
}

export function etiquetaEspecie(especie: Especie): string {
  switch (especie) {
    case "perro":
      return "Perro";
    case "gato":
      return "Gato";
    default:
      return "Otra especie";
  }
}

export function colorEstado(estado: EstadoMascota): string {
  return estado === "perdida" ? PALETA.terracota : PALETA.bosque;
}

/** Construye la URL pública CDN de un objeto de Supabase Storage. */
export function urlPublicaStorage(
  urlBase: string,
  bucket: string,
  ruta: string,
): string {
  const base = urlBase.replace(/\/$/, "");
  return `${base}/storage/v1/object/public/${bucket}/${ruta.replace(/^\/+/, "")}`;
}

/** Extrae latitud/longitud de un punto EWKT de PostGIS. */
export function coordenadasDeEwkt(ewkt: string | null): { lat: number; lng: number } | null {
  if (!ewkt) return null;
  const coincidencia = /POINT\s*\(\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\)/i.exec(ewkt);
  if (!coincidencia) return null;
  return { lng: Number(coincidencia[1]), lat: Number(coincidencia[2]) };
}

/** Distancia aproximada en metros (fórmula de Haversine) para refugios y vista previa. */
export function distanciaHaversine(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const radio = 6_371_000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * radio * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function enlaceMaps(destino: { lat: number; lng: number }): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${destino.lat},${destino.lng}`;
}
