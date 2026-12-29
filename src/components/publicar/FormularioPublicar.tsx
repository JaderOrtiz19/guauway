"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Check,
  Compass,
  Heart,
  LoaderCircle,
  LocateFixed,
  MapPin,
  PawPrint,
  X,
} from "lucide-react";
import { ESPECIES, ESTADOS, MAPA_CENTRO, MAPA_ZOOM, RUTAS, SEXOS } from "@/lib/constants";
import { esquemaReporteMascota } from "@/lib/validation";
import { revalidarListadosMascotas } from "@/app/acciones";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { crearReporteMascota } from "@/lib/supabase/queries";
import { subirFotoMascota } from "@/lib/supabase/storage";
import { MapLoader } from "@/components/mapa/MapLoader";
import type { EstadoMascota } from "@/types/domain";

export function FormularioPublicar({ userId }: { userId: string }) {
  const router = useRouter();
  const archivoRef = useRef<HTMLInputElement>(null);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);
  const [estado, setEstado] = useState<EstadoMascota>("perdida");
  const [punto, setPunto] = useState<{ lat: number; lng: number } | null>(null);
  const [ubicando, setUbicando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const vistaPreviaRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (vistaPreviaRef.current) URL.revokeObjectURL(vistaPreviaRef.current);
    };
  }, []);

  function seleccionarFoto(siguiente: File | null) {
    if (vistaPreviaRef.current) URL.revokeObjectURL(vistaPreviaRef.current);
    const url = siguiente ? URL.createObjectURL(siguiente) : null;
    vistaPreviaRef.current = url;
    setArchivo(siguiente);
    setVistaPrevia(url);
  }

  function usarMiUbicacion() {
    if (!("geolocation" in navigator)) {
      setError("Tu navegador no permite usar la ubicación. Toca el mapa para señalar el lugar.");
      return;
    }
    setError(null);
    setUbicando(true);
    navigator.geolocation.getCurrentPosition(
      (posicion) => {
        setPunto({
          lat: posicion.coords.latitude,
          lng: posicion.coords.longitude,
        });
        setUbicando(false);
      },
      () => {
        setUbicando(false);
        setError("No pudimos obtener tu ubicación. Toca el mapa para elegir el punto.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function publicar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    const datos = new FormData(evento.currentTarget);

    if (!punto) {
      setError("Señala la ubicación en el mapa o usa tu ubicación actual.");
      return;
    }

    const validacion = esquemaReporteMascota.safeParse({
      nombre: datos.get("nombre"),
      especie: datos.get("especie"),
      raza: datos.get("raza") ?? "",
      color: datos.get("color") ?? "",
      edad: datos.get("edad") ?? "",
      sexo: datos.get("sexo") ?? "desconocido",
      descripcion: datos.get("descripcion"),
      estado,
      urgente: datos.get("urgente") === "on",
      ubicacion_texto: datos.get("ubicacion_texto"),
      latitud: punto.lat,
      longitud: punto.lng,
    });

    if (!validacion.success) {
      setError(validacion.error.issues[0]?.message ?? "Revisa los campos del formulario");
      return;
    }

    setEnviando(true);
    const supabase = crearClienteNavegador();
    try {
      let fotoUrl: string | null = null;
      if (archivo) {
        fotoUrl = await subirFotoMascota(supabase, userId, archivo);
      }
      const mascota = await crearReporteMascota(supabase, userId, {
        ...validacion.data,
        foto_url: fotoUrl,
      });
      await revalidarListadosMascotas();
      const lista = mascota.estado === "perdida" ? RUTAS.perdidos : RUTAS.encontrados;
      router.push(`${lista}?mascota=${mascota.id}`);
      router.refresh();
    } catch (motivo) {
      setError(
        motivo instanceof Error
          ? motivo.message
          : "No se pudo publicar el reporte. Intenta de nuevo.",
      );
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={publicar} className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
      <div className="space-y-6">
        <section className="tarjeta space-y-4 p-5 sm:p-6" aria-labelledby="tipo-reporte">
          <div>
            <h2 id="tipo-reporte" className="text-display text-xl font-semibold text-tinta">
              ¿Qué ocurrió?
            </h2>
            <p className="mt-1 text-sm text-tinta-suave">
              Elige el tipo de reporte para que aparezca en el listado correcto.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {ESTADOS.map(({ value, label }) => {
              const activo = estado === value;
              const Perdida = value === "perdida";
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => setEstado(value)}
                  className={`flex min-h-24 flex-col items-start justify-between gap-2 rounded-2xl border p-4 text-left transition-colors ${
                    activo
                      ? Perdida
                        ? "border-terracota bg-terracota-suave"
                        : "border-bosque bg-bosque-suave"
                      : "border-borde bg-arena hover:border-tinta-suave/40"
                  }`}
                >
                  <span
                    className={`flex size-9 items-center justify-center rounded-xl ${
                      Perdida
                        ? "bg-terracota-cta text-on-terracota"
                        : "bg-bosque-cta text-on-bosque"
                    }`}
                  >
                    {Perdida ? (
                      <PawPrint className="size-4" aria-hidden="true" />
                    ) : (
                      <Heart className="size-4" aria-hidden="true" />
                    )}
                  </span>
                  <span className="text-sm font-semibold text-tinta">{label}</span>
                </button>
              );
            })}
          </div>
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-borde bg-arena px-3.5 text-sm font-medium text-tinta has-[:checked]:border-ambar/60 has-[:checked]:bg-ambar-suave">
            <input
              type="checkbox"
              name="urgente"
              className="size-4 accent-ambar"
            />
            Marcar como urgente (se destaca en el mapa y los listados)
          </label>
        </section>

        <section className="tarjeta space-y-4 p-5 sm:p-6" aria-labelledby="datos-mascota">
          <h2 id="datos-mascota" className="text-display text-xl font-semibold text-tinta">
            Cuéntanos sobre la mascota
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mascota-nombre" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
                Nombre <span className="text-terracota">*</span>
              </label>
              <input
                id="mascota-nombre"
                name="nombre"
                type="text"
                required
                maxLength={120}
                placeholder="Ej. Luna, Rocky…"
                className="campo"
              />
            </div>
            <div>
              <label htmlFor="mascota-especie" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
                Especie <span className="text-terracota">*</span>
              </label>
              <select id="mascota-especie" name="especie" defaultValue="perro" className="campo">
                {ESPECIES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="mascota-raza" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
                Raza <span className="font-normal">(opcional)</span>
              </label>
              <input
                id="mascota-raza"
                name="raza"
                type="text"
                maxLength={100}
                placeholder="Ej. Labrador, mestizo…"
                className="campo"
              />
            </div>
            <div>
              <label htmlFor="mascota-color" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
                Color <span className="font-normal">(opcional)</span>
              </label>
              <input
                id="mascota-color"
                name="color"
                type="text"
                maxLength={80}
                placeholder="Ej. Caramelo con manchas blancas"
                className="campo"
              />
            </div>
            <div>
              <label htmlFor="mascota-edad" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
                Edad aproximada <span className="font-normal">(opcional)</span>
              </label>
              <input
                id="mascota-edad"
                name="edad"
                type="text"
                maxLength={40}
                placeholder="Ej. 2 años, cachorro…"
                className="campo"
              />
            </div>
            <div>
              <label htmlFor="mascota-sexo" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
                Sexo
              </label>
              <select id="mascota-sexo" name="sexo" defaultValue="desconocido" className="campo">
                {SEXOS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="mascota-descripcion" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
              Descripción y señales distintivas <span className="text-terracota">*</span>
            </label>
            <textarea
              id="mascota-descripcion"
              name="descripcion"
              rows={4}
              required
              minLength={10}
              maxLength={2000}
              placeholder="Collar, cicatrices, comportamiento, cómo se llama, dónde suele estar…"
              className="campo resize-y"
            />
          </div>
        </section>
      </div>

      <div className="space-y-6 lg:sticky lg:top-20">
        <section className="tarjeta space-y-4 p-5 sm:p-6" aria-labelledby="foto-mascota">
          <div className="flex items-center justify-between gap-2">
            <h2 id="foto-mascota" className="text-display text-xl font-semibold text-tinta">
              Una buena foto ayuda mucho
            </h2>
            <Camera className="size-5 text-terracota" aria-hidden="true" />
          </div>

          <input
            ref={archivoRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(evento) => seleccionarFoto(evento.target.files?.[0] ?? null)}
            aria-label="Seleccionar foto de la mascota"
          />

          {vistaPrevia ? (
            <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-borde bg-arena-oscuro">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={vistaPrevia}
                alt="Vista previa de la foto de la mascota"
                className="size-full object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  seleccionarFoto(null);
                  if (archivoRef.current) archivoRef.current.value = "";
                }}
                aria-label="Quitar foto"
                className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-papel/95 text-tinta shadow-md"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => archivoRef.current?.click()}
              className="flex aspect-4/3 w-full flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-terracota/45 bg-arena px-4 text-center transition-colors hover:border-terracota hover:bg-terracota-suave/40"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-terracota-suave text-terracota-texto">
                <Camera className="size-6" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-tinta">Añadir foto</span>
              <span className="text-xs text-tinta-suave">JPG, PNG o WebP · máximo 5 MB</span>
            </button>
          )}
          {vistaPrevia ? (
            <button
              type="button"
              onClick={() => archivoRef.current?.click()}
              className="boton-secundario min-h-10 w-full text-sm"
            >
              Cambiar foto
            </button>
          ) : null}
        </section>

        <section className="tarjeta space-y-4 p-5 sm:p-6" aria-labelledby="ubicacion-reporte">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="ubicacion-reporte" className="text-display text-xl font-semibold text-tinta">
              ¿Dónde fue la última vez?
            </h2>
            <button
              type="button"
              onClick={usarMiUbicacion}
              disabled={ubicando}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-borde bg-arena px-3 text-xs font-semibold text-tinta transition-colors hover:bg-arena-oscuro disabled:opacity-60"
            >
              <LocateFixed className="size-4 text-terracota" aria-hidden="true" />
              {ubicando ? "Ubicando…" : "Usar mi ubicación actual"}
            </button>
          </div>

          <div>
            <label htmlFor="mascota-lugar" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
              Barrio, calle o referencia <span className="text-terracota">*</span>
            </label>
            <input
              id="mascota-lugar"
              name="ubicacion_texto"
              type="text"
              required
              minLength={3}
              maxLength={250}
              placeholder="Ej. Parque de la Maria, El Rodadero"
              className="campo"
            />
          </div>

          <div className="space-y-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-tinta-suave">
              <MapPin className="size-4 text-terracota" aria-hidden="true" />
              {punto
                ? `Punto seleccionado: ${punto.lat.toFixed(5)}, ${punto.lng.toFixed(5)}`
                : "Toca el mapa para colocar el punto exacto"}
            </p>
            <MapLoader
              centro={punto ?? MAPA_CENTRO}
              zoom={punto ? 15 : MAPA_ZOOM}
              punto={punto}
              onPointChange={setPunto}
              scrollWheelZoom
              className="h-64 min-h-64"
            />
            <p className="flex items-center gap-1.5 text-xs text-tinta-suave">
              <Compass className="size-3.5" aria-hidden="true" />
              También puedes arrastrar el marcador para ajustarlo.
            </p>
          </div>
        </section>

        {error ? (
          <p role="alert" className="rounded-xl bg-terracota-suave px-4 py-3 text-sm font-medium text-terracota-oscuro">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={enviando}
          className="boton-primario min-h-12 w-full"
        >
          {enviando ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Check className="size-4" aria-hidden="true" />
          )}
          {enviando ? "Publicando reporte…" : "Publicar reporte"}
        </button>
      </div>
    </form>
  );
}
