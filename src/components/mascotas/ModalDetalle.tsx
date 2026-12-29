"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  PawPrint,
  Send,
  Share2,
  ShieldCheck,
  X,
} from "lucide-react";
import { RUTAS } from "@/lib/constants";
import {
  etiquetaEspecie,
  formatearDistancia,
  formatearFechaRelativa,
} from "@/lib/format";
import { revalidarListadosMascotas } from "@/app/acciones";
import { esquemaMensajeContacto } from "@/lib/validation";
import { crearClienteNavegador } from "@/lib/supabase/client";
import {
  crearMensajeContacto,
  marcarComoReunida,
} from "@/lib/supabase/queries";
import { MapLoader } from "@/components/mapa/MapLoader";
import { EstadoBadge } from "@/components/mascotas/EstadoBadge";
import type { MascotaCercana } from "@/types/domain";

interface ModalDetalleProps {
  mascota: MascotaCercana;
  usuarioId: string | null;
  onCerrar: () => void;
  onActualizado?: () => void;
}

export function ModalDetalle({
  mascota,
  usuarioId,
  onCerrar,
  onActualizado,
}: ModalDetalleProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const botonCerrar = useRef<HTMLButtonElement>(null);

  const [mensaje, setMensaje] = useState("");
  const [contacto, setContacto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [cerrando, setCerrando] = useState(false);
  const [compartido, setCompartido] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const esDueno = Boolean(usuarioId && usuarioId === mascota.user_id);

  useEffect(() => {
    botonCerrar.current?.focus();
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const alPulsarTecla = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", alPulsarTecla);

    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener("keydown", alPulsarTecla);
    };
  }, [onCerrar]);

  function cerrar() {
    const parametros = new URLSearchParams(searchParams.toString());
    if (parametros.get("mascota") === mascota.id) {
      parametros.delete("mascota");
      const consulta = parametros.toString();
      router.replace(consulta ? `${pathname}?${consulta}` : pathname, { scroll: false });
    }
    onCerrar();
  }

  async function compartir() {
    const enlace = `${window.location.origin}${pathname}?mascota=${mascota.id}`;
    const esTactil =
      typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;

    if (esTactil && navigator.share) {
      try {
        await navigator.share({
          title: `${mascota.nombre} · GuauWay`,
          text: `Reporte de ${mascota.estado === "perdida" ? "mascota perdida" : "mascota encontrada"}: ${mascota.nombre} en ${mascota.ubicacion_texto}`,
          url: enlace,
        });
        return;
      } catch (motivo) {
        // Si la persona cancela el panel nativo, no hacemos nada; si falla, caemos al portapapeles.
        if (motivo instanceof Error && motivo.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(enlace);
      setCompartido(true);
      setTimeout(() => setCompartido(false), 2500);
    } catch {
      setError("No se pudo compartir el enlace. Intenta copiarlo desde la barra del navegador.");
    }
  }

  async function enviarMensaje(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setExito(null);

    const validacion = esquemaMensajeContacto.safeParse({ descripcion: mensaje, contacto });
    if (!validacion.success) {
      setError(validacion.error.issues[0]?.message ?? "Revisa el mensaje");
      return;
    }
    if (!usuarioId) return;

    setEnviando(true);
    try {
      await crearMensajeContacto(
        crearClienteNavegador(),
        usuarioId,
        mascota.id,
        validacion.data,
      );
      setMensaje("");
      setContacto("");
      setExito("Mensaje enviado. Quien publicó el reporte lo recibirá en privado.");
      router.refresh();
    } catch (motivo) {
      setError(motivo instanceof Error ? motivo.message : "No se pudo enviar el mensaje");
    } finally {
      setEnviando(false);
    }
  }

  async function cerrarReporte() {
    setError(null);
    setCerrando(true);
    try {
      const resultado = await marcarComoReunida(crearClienteNavegador(), mascota.id);
      if (!resultado) {
        setError("Solo quien publicó el reporte puede marcarlo como reunida.");
        return;
      }
      await revalidarListadosMascotas();
      onActualizado?.();
      router.refresh();
      cerrar();
    } catch (motivo) {
      setError(motivo instanceof Error ? motivo.message : "No se pudo cerrar el reporte");
    } finally {
      setCerrando(false);
    }
  }

  const detalle = [mascota.raza, mascota.color, mascota.edad]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
      role="presentation"
    >
      <div
        className="absolute inset-0 bg-scrim backdrop-blur-[3px]"
        onClick={cerrar}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-detalle"
        className="guauway-hoja relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-borde bg-papel shadow-2xl sm:max-w-2xl sm:rounded-3xl"
      >
        <div className="relative aspect-16/10 w-full shrink-0 overflow-hidden bg-arena-oscuro sm:aspect-[16/8]">
          {mascota.foto_url ? (
            <Image
              src={mascota.foto_url}
              alt={`Foto de ${mascota.nombre}`}
              fill
              sizes="(max-width: 640px) 100vw, 672px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-terracota/60">
              <PawPrint className="size-20" strokeWidth={1.2} aria-hidden="true" />
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3.5">
            <EstadoBadge
              estado={mascota.estado}
              urgente={mascota.urgente}
              resuelta={mascota.resuelta}
              flotante
            />
            <button
              ref={botonCerrar}
              type="button"
              onClick={cerrar}
              aria-label="Cerrar detalle"
              className="pointer-events-auto flex size-10 items-center justify-center rounded-full bg-papel/95 text-tinta shadow-md transition-colors hover:bg-papel"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 pb-7 pt-5 sm:px-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <h2
                id="titulo-detalle"
                className="text-display text-3xl font-semibold leading-tight text-tinta"
              >
                {mascota.nombre}
              </h2>
              <p className="text-sm text-tinta-suave">
                {[etiquetaEspecie(mascota.especie), detalle].filter(Boolean).join(" · ")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={compartir}
                className="boton-secundario min-h-10 gap-1.5 px-3 text-sm"
              >
                {compartido ? (
                  <Check className="size-4 text-bosque" aria-hidden="true" />
                ) : (
                  <Share2 className="size-4" aria-hidden="true" />
                )}
                {compartido ? "Enlace copiado" : "Compartir"}
              </button>
            </div>
          </div>

          <p className="whitespace-pre-line text-[0.9375rem] leading-relaxed text-tinta">
            {mascota.descripcion}
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-borde bg-arena p-3.5">
              <p className="flex items-center gap-2 text-xs font-semibold text-tinta-suave">
                <MapPin className="size-4 text-terracota" aria-hidden="true" />
                Última ubicación conocida
              </p>
              <p className="mt-1.5 text-sm font-semibold text-tinta">
                {mascota.ubicacion_texto}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-tinta-suave">
                {typeof mascota.distancia_m === "number" ? (
                  <span>A {formatearDistancia(mascota.distancia_m)} de Santa Marta</span>
                ) : null}
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${mascota.latitud},${mascota.longitud}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-terracota-oscuro hover:underline"
                >
                  <Navigation className="size-3.5" aria-hidden="true" />
                  Cómo llegar
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-borde bg-arena p-3.5">
              <p className="flex items-center gap-2 text-xs font-semibold text-tinta-suave">
                <Clock className="size-4 text-terracota" aria-hidden="true" />
                Reporte publicado
              </p>
              <p className="mt-1.5 text-sm font-semibold text-tinta" suppressHydrationWarning>
                {formatearFechaRelativa(mascota.fecha_reporte)}
              </p>
              <p className="mt-1 text-xs text-tinta-suave">
                {mascota.resuelta
                  ? "La familia confirmó el reencuentro."
                  : "Los reportes se actualizan en tiempo real."}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-borde">
            <MapLoader
              centro={{ lat: mascota.latitud, lng: mascota.longitud }}
              zoom={15}
              className="h-48 min-h-48 rounded-none border-0"
              puntos={[
                {
                  id: mascota.id,
                  lat: mascota.latitud,
                  lng: mascota.longitud,
                  estado: mascota.estado,
                  urgente: mascota.urgente,
                  resuelta: mascota.resuelta,
                  foto_url: mascota.foto_url,
                },
              ]}
              puntoSeleccionadoId={mascota.id}
            />
          </div>

          {error ? (
            <p role="alert" className="rounded-xl bg-terracota-suave px-3.5 py-2.5 text-sm font-medium text-terracota-oscuro">
              {error}
            </p>
          ) : null}
          {exito ? (
            <p role="status" className="rounded-xl bg-bosque-suave px-3.5 py-2.5 text-sm font-medium text-bosque">
              {exito}
            </p>
          ) : null}

          {esDueno && !mascota.resuelta ? (
            <div className="space-y-3 rounded-2xl border border-bosque/25 bg-bosque-suave p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-bosque">
                <ShieldCheck className="size-4" aria-hidden="true" />
                Este es tu reporte
              </p>
              <p className="text-sm text-tinta-suave">
                ¿Ya volvió a casa? Cierra el reporte para que la comunidad deje de buscarla.
              </p>
              <button
                type="button"
                onClick={cerrarReporte}
                disabled={cerrando}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-bosque-cta px-4 text-sm font-semibold text-on-bosque transition-colors hover:bg-bosque-hover disabled:opacity-60"
              >
                <Check className="size-4" aria-hidden="true" />
                {cerrando ? "Cerrando…" : "Marcar como reunida"}
              </button>
            </div>
          ) : null}

          {!esDueno && !mascota.resuelta ? (
            <form onSubmit={enviarMensaje} className="space-y-3 border-t border-borde pt-5">
              <div className="flex items-center gap-2">
                <MessageCircle className="size-5 text-terracota" aria-hidden="true" />
                <h3 className="text-display text-xl font-semibold text-tinta">
                  {mascota.estado === "perdida" ? "¿Tienes información?" : "¿Podría ser tu mascota?"}
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-tinta-suave">
                Envía un mensaje a quien publicó el reporte. Tu teléfono o correo solo se comparte
                si tú lo incluyes y nunca se muestra en el reporte público.
              </p>

              {usuarioId ? (
                <>
                  <div>
                    <label htmlFor="mensaje-contacto" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
                      Tu mensaje
                    </label>
                    <textarea
                      id="mensaje-contacto"
                      name="descripcion"
                      rows={3}
                      required
                      minLength={10}
                      maxLength={2000}
                      value={mensaje}
                      onChange={(evento) => setMensaje(evento.target.value)}
                      placeholder="Cuéntale dónde la viste, qué señales tiene o por qué crees que es tuya…"
                      className="campo resize-y"
                    />
                  </div>
                  <div>
                    <label htmlFor="contacto-remitente" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
                      Tu teléfono o correo <span className="font-normal">(opcional, solo para el dueño)</span>
                    </label>
                    <input
                      id="contacto-remitente"
                      name="contacto"
                      type="text"
                      maxLength={120}
                      value={contacto}
                      onChange={(evento) => setContacto(evento.target.value)}
                      placeholder="Ej. 300 123 4567"
                      className="campo"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={enviando}
                    className="boton-primario min-h-11 w-full"
                  >
                    <Send className="size-4" aria-hidden="true" />
                    {enviando ? "Enviando…" : "Enviar mensaje privado"}
                  </button>
                </>
              ) : (
                <Link
                  href={`${RUTAS.login}?next=${encodeURIComponent(`${pathname}?mascota=${mascota.id}`)}`}
                  className="boton-primario min-h-11 w-full"
                >
                  Inicia sesión para contactar
                </Link>
              )}
            </form>
          ) : null}
        </div>
      </div>
    </div>
  );
}
