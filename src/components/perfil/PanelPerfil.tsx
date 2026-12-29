"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Camera,
  Check,
  Clock,
  ExternalLink,
  LoaderCircle,
  Mail,
  MapPin,
  MessageCircle,
  PawPrint,
  Trash2,
  UserRound,
} from "lucide-react";
import { RUTAS } from "@/lib/constants";
import {
  coordenadasDeEwkt,
  etiquetaEspecie,
  formatearFechaRelativa,
} from "@/lib/format";
import { revalidarListadosMascotas } from "@/app/acciones";
import { esquemaPerfil } from "@/lib/validation";
import { crearClienteNavegador } from "@/lib/supabase/client";
import {
  eliminarMascota,
  guardarPerfil,
  marcarComoReunida,
  marcarNotificacionLeida,
} from "@/lib/supabase/queries";
import { subirAvatar } from "@/lib/supabase/storage";
import { useRealtimeRefresh } from "@/lib/supabase/realtime";
import { EstadoBadge } from "@/components/mascotas/EstadoBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Mascota, MensajeRecibido, Notificacion, Perfil } from "@/types/domain";

type Pestaña = "publicaciones" | "mensajes" | "notificaciones" | "cuenta";

export function PanelPerfil({
  perfil,
  email,
  mascotas,
  notificaciones,
  mensajes,
}: {
  perfil: Perfil;
  email: string;
  mascotas: Mascota[];
  notificaciones: Notificacion[];
  mensajes: MensajeRecibido[];
}) {
  useRealtimeRefresh();

  const router = useRouter();
  const archivoRef = useRef<HTMLInputElement>(null);
  const [pestaña, setPestaña] = useState<Pestaña>("publicaciones");
  const [avatarUrl, setAvatarUrl] = useState(perfil.avatar_url);
  const [archivoAvatar, setArchivoAvatar] = useState<File | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [accionId, setAccionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const noLeidas = notificaciones.filter((n) => !n.leida).length;

  const avatarBlobRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (avatarBlobRef.current) URL.revokeObjectURL(avatarBlobRef.current);
    };
  }, []);

  function seleccionarAvatar(siguiente: File | null) {
    if (avatarBlobRef.current) URL.revokeObjectURL(avatarBlobRef.current);
    const url = siguiente ? URL.createObjectURL(siguiente) : null;
    avatarBlobRef.current = url;
    setAvatarUrl(url ?? perfil.avatar_url);
    setArchivoAvatar(siguiente);
  }

  async function guardarCuenta(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setAviso(null);
    const datos = new FormData(evento.currentTarget);
    const validacion = esquemaPerfil.safeParse({
      nombre: datos.get("nombre"),
      telefono: datos.get("telefono") ?? "",
      direccion: datos.get("direccion") ?? "",
    });
    if (!validacion.success) {
      setError(validacion.error.issues[0]?.message ?? "Revisa los datos");
      return;
    }

    setGuardando(true);
    const supabase = crearClienteNavegador();
    try {
      let nuevaUrl = perfil.avatar_url;
      if (archivoAvatar) {
        nuevaUrl = await subirAvatar(supabase, perfil.id, archivoAvatar);
      }
      const actualizado = await guardarPerfil(supabase, perfil.id, validacion.data, nuevaUrl);
      if (avatarBlobRef.current) URL.revokeObjectURL(avatarBlobRef.current);
      avatarBlobRef.current = null;
      setAvatarUrl(actualizado.avatar_url);
      setArchivoAvatar(null);
      if (archivoRef.current) archivoRef.current.value = "";
      setAviso("Tu perfil se guardó correctamente.");
      router.refresh();
    } catch (motivo) {
      setError(motivo instanceof Error ? motivo.message : "No se pudo guardar el perfil");
    } finally {
      setGuardando(false);
    }
  }

  async function reunir(mascotaId: string) {
    setError(null);
    setAccionId(mascotaId);
    try {
      await marcarComoReunida(crearClienteNavegador(), mascotaId);
      await revalidarListadosMascotas();
      router.refresh();
    } catch (motivo) {
      setError(motivo instanceof Error ? motivo.message : "No se pudo cerrar el reporte");
    } finally {
      setAccionId(null);
    }
  }

  async function borrar(mascotaId: string) {
    if (!window.confirm("¿Eliminar este reporte? Esta acción no se puede deshacer.")) return;
    setError(null);
    setAccionId(mascotaId);
    try {
      await eliminarMascota(crearClienteNavegador(), mascotaId);
      await revalidarListadosMascotas();
      router.refresh();
    } catch (motivo) {
      setError(motivo instanceof Error ? motivo.message : "No se pudo eliminar el reporte");
    } finally {
      setAccionId(null);
    }
  }

  async function leerNotificacion(id: string) {
    try {
      await marcarNotificacionLeida(crearClienteNavegador(), id);
      router.refresh();
    } catch {
      // El estado se sincroniza en el próximo refresco en tiempo real.
    }
  }

  const pestañas: { id: Pestaña; etiqueta: string; Icono: typeof PawPrint; conta?: number }[] = [
    { id: "publicaciones", etiqueta: "Mis publicaciones", Icono: PawPrint, conta: mascotas.length },
    { id: "mensajes", etiqueta: "Mensajes", Icono: MessageCircle, conta: mensajes.length },
    { id: "notificaciones", etiqueta: "Notificaciones", Icono: Bell, conta: noLeidas },
    { id: "cuenta", etiqueta: "Mi cuenta", Icono: UserRound },
  ];

  return (
    <div className="space-y-6">
      <section className="tarjeta flex flex-wrap items-center gap-4 p-5 sm:p-6">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-terracota-suave">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={`Foto de perfil de ${perfil.nombre}`}
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-terracota-oscuro">
              <UserRound className="size-7" aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-display text-2xl font-semibold text-tinta">{perfil.nombre}</h2>
          <p className="truncate text-sm text-tinta-suave">{email}</p>
        </div>
        <Link href={RUTAS.publicar} className="boton-primario min-h-11">
          <PawPrint className="size-4" aria-hidden="true" />
          Nuevo reporte
        </Link>
      </section>

      {error ? (
        <p role="alert" className="rounded-xl bg-terracota-suave px-4 py-3 text-sm font-medium text-terracota-oscuro">
          {error}
        </p>
      ) : null}
      {aviso ? (
        <p role="status" className="rounded-xl bg-bosque-suave px-4 py-3 text-sm font-medium text-bosque">
          {aviso}
        </p>
      ) : null}

      <div
        role="tablist"
        aria-label="Secciones de mi perfil"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {pestañas.map(({ id, etiqueta, Icono, conta }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={pestaña === id}
            onClick={() => {
              setPestaña(id);
              setError(null);
              setAviso(null);
            }}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
              pestaña === id
                ? "border-terracota bg-terracota-cta text-on-terracota"
                : "border-borde bg-papel text-tinta-suave hover:text-tinta"
            }`}
          >
            <Icono className="size-4" aria-hidden="true" />
            {etiqueta}
            {conta ? (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                  pestaña === id ? "bg-white/20" : "bg-arena text-tinta-suave"
                }`}
              >
                {conta}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {pestaña === "publicaciones" ? (
        mascotas.length === 0 ? (
          <EmptyState
            titulo="Todavía no has publicado ningún reporte"
            descripcion="Cuando publiques una mascota perdida o encontrada aparecerá aquí para que puedas cerrarla o eliminarla."
            accion={
              <Link href={RUTAS.publicar} className="boton-primario min-h-11">
                Publicar mi primer reporte
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {mascotas.map((mascota) => {
              const ruta =
                mascota.estado === "perdida" ? RUTAS.perdidos : RUTAS.encontrados;
              const coords = coordenadasDeEwkt(mascota.ubicacion);
              return (
                <article key={mascota.id} className="tarjeta overflow-hidden">
                  <div className="relative aspect-4/3 bg-arena-oscuro">
                    {mascota.foto_url ? (
                      <Image
                        src={mascota.foto_url}
                        alt={`Foto de ${mascota.nombre}`}
                        fill
                        sizes="(max-width: 640px) 92vw, 33vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-terracota/60">
                        <PawPrint className="size-14" strokeWidth={1.3} aria-hidden="true" />
                      </div>
                    )}
                    <div className="absolute inset-x-0 top-0 flex flex-wrap gap-1.5 p-3">
                      <EstadoBadge
                        estado={mascota.estado}
                        urgente={mascota.urgente}
                        resuelta={mascota.resuelta}
                        flotante
                      />
                    </div>
                  </div>
                  <div className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-display text-xl font-semibold text-tinta">
                          {mascota.nombre}
                        </h3>
                        <p className="text-xs text-tinta-suave">
                          {etiquetaEspecie(mascota.especie)} · {mascota.ubicacion_texto}
                        </p>
                      </div>
                      <span
                        className="inline-flex shrink-0 items-center gap-1 text-xs text-tinta-suave"
                        suppressHydrationWarning
                      >
                        <Clock className="size-3.5" aria-hidden="true" />
                        {formatearFechaRelativa(mascota.fecha_reporte)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 border-t border-borde pt-3">
                      <Link
                        href={`${ruta}?mascota=${mascota.id}`}
                        className="boton-secundario min-h-9 gap-1 px-3 text-xs"
                      >
                        Ver reporte
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                      </Link>
                      {!mascota.resuelta ? (
                        <button
                          type="button"
                          disabled={accionId === mascota.id}
                          onClick={() => reunir(mascota.id)}
                          className="inline-flex min-h-9 items-center gap-1 rounded-xl bg-bosque-cta px-3 text-xs font-semibold text-on-bosque transition-colors hover:bg-bosque-hover disabled:opacity-60"
                        >
                          <Check className="size-3.5" aria-hidden="true" />
                          Reunida
                        </button>
                      ) : null}
                      <button
                        type="button"
                        disabled={accionId === mascota.id}
                        onClick={() => borrar(mascota.id)}
                        aria-label={`Eliminar reporte de ${mascota.nombre}`}
                        className="ml-auto inline-flex size-9 items-center justify-center rounded-xl border border-borde text-tinta-suave transition-colors hover:border-terracota hover:text-terracota disabled:opacity-60"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                    {coords ? (
                      <p className="text-[11px] text-tinta-suave/80">
                        Coordenadas: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
                      </p>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : null}

      {pestaña === "mensajes" ? (
        mensajes.length === 0 ? (
          <EmptyState
            titulo="Aún no te han escrito"
            descripcion="Cuando alguien envíe una pista o reconozca a una de tus mascotas, el mensaje llegará aquí en privado."
          />
        ) : (
          <div className="space-y-3">
            {mensajes.map((mensaje) => (
              <article key={mensaje.id} className="tarjeta space-y-3 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-terracota-suave text-terracota-texto">
                      <MessageCircle className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-tinta">
                        Sobre {mensaje.mascota_nombre ?? "tu reporte"}
                      </p>
                      <p className="text-xs text-tinta-suave" suppressHydrationWarning>
                        {formatearFechaRelativa(mensaje.created_at)}
                      </p>
                    </div>
                  </div>
                  {mensaje.contacto ? (
                    <a
                      href={
                        mensaje.contacto.includes("@")
                          ? `mailto:${mensaje.contacto}`
                          : `tel:${mensaje.contacto.replace(/\s+/g, "")}`
                      }
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-bosque-suave px-3 text-xs font-semibold text-bosque hover:bg-bosque/15"
                    >
                      <Mail className="size-3.5" aria-hidden="true" />
                      {mensaje.contacto}
                    </a>
                  ) : null}
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-tinta">
                  {mensaje.descripcion}
                </p>
                {mensaje.mascota_foto_url ? (
                  <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-borde">
                    <Image
                      src={mensaje.mascota_foto_url}
                      alt={`Foto de ${mensaje.mascota_nombre ?? "la mascota"}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )
      ) : null}

      {pestaña === "notificaciones" ? (
        notificaciones.length === 0 ? (
          <EmptyState
            titulo="Sin notificaciones por ahora"
            descripcion="Aquí verás mensajes nuevos, cierres de reportes y avisos de la comunidad."
          />
        ) : (
          <div className="space-y-2.5">
            {notificaciones.map((notificacion) => (
              <article
                key={notificacion.id}
                className={`tarjeta flex flex-wrap items-start justify-between gap-3 p-4 ${
                  notificacion.leida ? "opacity-80" : "border-terracota/40 bg-terracota-suave/25"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-arena text-terracota">
                    <Bell className="size-4" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-tinta">{notificacion.titulo}</h3>
                    <p className="text-sm text-tinta-suave">{notificacion.mensaje}</p>
                    <p className="text-xs text-tinta-suave/80" suppressHydrationWarning>
                      {formatearFechaRelativa(notificacion.created_at)}
                    </p>
                  </div>
                </div>
                {!notificacion.leida ? (
                  <button
                    type="button"
                    onClick={() => leerNotificacion(notificacion.id)}
                    className="boton-secundario min-h-9 px-3 text-xs"
                  >
                    Marcar leída
                  </button>
                ) : null}
              </article>
            ))}
          </div>
        )
      ) : null}

      {pestaña === "cuenta" ? (
        <form onSubmit={guardarCuenta} className="tarjeta max-w-2xl space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="text-display text-xl font-semibold text-tinta">Editar mi perfil</h2>
            <p className="mt-1 text-sm text-tinta-suave">
              Tus datos de contacto solo se usan para responder mensajes, nunca se muestran en los reportes públicos.
            </p>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-tinta-suave">
              Foto de perfil
            </span>
            <input
              ref={archivoRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(evento) => seleccionarAvatar(evento.target.files?.[0] ?? null)}
              aria-label="Seleccionar foto de perfil"
            />
            <button
              type="button"
              onClick={() => archivoRef.current?.click()}
              className="boton-secundario min-h-10 gap-2 text-sm"
            >
              <Camera className="size-4 text-terracota" aria-hidden="true" />
              {archivoAvatar ? "Cambiar foto seleccionada" : "Subir foto"}
            </button>
          </div>

          <div>
            <label htmlFor="perfil-nombre" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
              Nombre <span className="text-terracota">*</span>
            </label>
            <input
              id="perfil-nombre"
              name="nombre"
              type="text"
              required
              maxLength={100}
              defaultValue={perfil.nombre}
              className="campo"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="perfil-telefono" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
                Teléfono <span className="font-normal">(privado)</span>
              </label>
              <input
                id="perfil-telefono"
                name="telefono"
                type="tel"
                maxLength={40}
                defaultValue={perfil.telefono ?? ""}
                placeholder="300 123 4567"
                className="campo"
              />
            </div>
            <div>
              <label htmlFor="perfil-direccion" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
                Ciudad o barrio <span className="font-normal">(privado)</span>
              </label>
              <input
                id="perfil-direccion"
                name="direccion"
                type="text"
                maxLength={250}
                defaultValue={perfil.direccion ?? ""}
                placeholder="Santa Marta"
                className="campo"
              />
            </div>
          </div>
          <div className="rounded-xl border border-borde bg-arena px-3.5 py-2.5 text-xs text-tinta-suave">
            <MapPin className="mr-1.5 inline size-3.5 text-terracota" aria-hidden="true" />
            Correo de acceso: {email}
          </div>
          <button type="submit" disabled={guardando} className="boton-primario min-h-11">
            {guardando ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="size-4" aria-hidden="true" />
            )}
            {guardando ? "Guardando…" : "Guardar cambios"}
          </button>
        </form>
      ) : null}
    </div>
  );
}
