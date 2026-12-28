"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { BUCKETS } from "@/lib/constants";
import { redimensionarImagen } from "@/lib/imagen";
import { urlPublicaStorage } from "@/lib/format";
import type { Database } from "@/types/database";

type Cliente = SupabaseClient<Database>;

const MIME_PERMITIDOS = new Set(["image/jpeg", "image/png", "image/webp"]);
const LIMITE_MASCOTAS = 5 * 1024 * 1024;
const LIMITE_AVATARS = 2 * 1024 * 1024;

function extensionDe(tipo: string): string {
  return tipo === "image/png" ? "png" : tipo === "image/webp" ? "webp" : "jpg";
}

async function subirImagen(
  cliente: Cliente,
  bucket: "mascotas" | "avatars",
  userId: string,
  archivo: File,
  limiteBytes: number,
  dimensionMaxima: number,
): Promise<string> {
  if (!MIME_PERMITIDOS.has(archivo.type)) {
    throw new Error("Solo se permiten imágenes JPG, PNG o WebP.");
  }
  if (archivo.size > limiteBytes) {
    throw new Error("La imagen supera el tamaño máximo permitido.");
  }

  const optimizada = await redimensionarImagen(archivo, dimensionMaxima);
  const ruta = `${userId}/${crypto.randomUUID()}.${extensionDe(optimizada.type)}`;

  const { error } = await cliente.storage
    .from(bucket === "mascotas" ? BUCKETS.mascotas : BUCKETS.avatars)
    .upload(ruta, optimizada, { contentType: optimizada.type, upsert: false });

  if (error) throw new Error(`No se pudo subir la imagen: ${error.message}`);

  return urlPublicaStorage(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    bucket === "mascotas" ? BUCKETS.mascotas : BUCKETS.avatars,
    ruta,
  );
}

export function subirFotoMascota(cliente: Cliente, userId: string, archivo: File) {
  return subirImagen(cliente, "mascotas", userId, archivo, LIMITE_MASCOTAS, 1400);
}

export function subirAvatar(cliente: Cliente, userId: string, archivo: File) {
  return subirImagen(cliente, "avatars", userId, archivo, LIMITE_AVATARS, 512);
}
