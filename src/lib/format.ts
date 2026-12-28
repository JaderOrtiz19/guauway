import { PALETA } from "@/lib/constants";
import type { EstadoMascota } from "@/types/domain";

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

export function colorEstado(estado: EstadoMascota): string {
  return estado === "perdida" ? PALETA.urgente : PALETA.encontrado;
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
