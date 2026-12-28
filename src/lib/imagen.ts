/** Redimensiona una imagen en el navegador antes de subirla a Supabase Storage. */
export async function redimensionarImagen(
  archivo: File,
  dimensionMaxima = 1400,
  calidad = 0.85,
): Promise<File> {
  if (typeof window === "undefined" || !("createImageBitmap" in window)) {
    return archivo;
  }

  const bitmap = await createImageBitmap(archivo);
  try {
    const escala = Math.min(1, dimensionMaxima / Math.max(bitmap.width, bitmap.height));
    if (escala === 1 && archivo.size <= 1_500_000) return archivo;

    const ancho = Math.max(1, Math.round(bitmap.width * escala));
    const alto = Math.max(1, Math.round(bitmap.height * escala));
    const lienzo = document.createElement("canvas");
    lienzo.width = ancho;
    lienzo.height = alto;

    const contexto = lienzo.getContext("2d");
    if (!contexto) return archivo;
    contexto.drawImage(bitmap, 0, 0, ancho, alto);

    const blob = await new Promise<Blob | null>((resolver) =>
      lienzo.toBlob(resolver, "image/jpeg", calidad),
    );
    if (!blob) return archivo;

    const nombre = archivo.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], nombre, { type: "image/jpeg" });
  } finally {
    bitmap.close();
  }
}
