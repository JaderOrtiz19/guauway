import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type {
  DatosMensajeContacto,
  DatosPerfil,
  DatosReporteMascota,
} from "@/lib/validation";
import type {
  EstadoMascota,
  Especie,
  Mascota,
  MascotaCercana,
  MensajeRecibido,
  Notificacion,
  Perfil,
  Refugio,
} from "@/types/domain";

type Cliente = SupabaseClient<Database>;

export interface OpcionesCercanas {
  lat: number;
  lng: number;
  radioKm?: number;
  estado?: EstadoMascota;
  especie?: Especie;
  busqueda?: string;
  soloUrgentes?: boolean;
  incluirResueltas?: boolean;
  limite?: number;
}

export async function obtenerMascotasCercanas(
  cliente: Cliente,
  opciones: OpcionesCercanas,
): Promise<MascotaCercana[]> {
  const radioKm = opciones.radioKm;
  const radio_m =
    typeof radioKm === "number" && Number.isFinite(radioKm) && radioKm > 0
      ? Math.round(radioKm * 1000)
      : null;

  const { data, error } = await cliente.rpc("buscar_mascotas_cercanas", {
    lat: opciones.lat,
    lng: opciones.lng,
    radio_m,
    tipo: opciones.estado ?? null,
    especie: opciones.especie ?? null,
    limite: opciones.limite ?? 50,
    busqueda: opciones.busqueda?.trim() || null,
    solo_urgentes: opciones.soloUrgentes ?? false,
    incluir_resueltas: opciones.incluirResueltas ?? false,
  });

  if (error) throw new Error(`No se pudieron cargar las mascotas cercanas: ${error.message}`);
  return data ?? [];
}

export async function obtenerMascotaPorId(
  cliente: Cliente,
  id: string,
): Promise<MascotaCercana | null> {
  const { data, error } = await cliente.rpc("obtener_mascota", { p_id: id });
  if (error) throw new Error(`No se pudo cargar el reporte: ${error.message}`);
  return data?.[0] ?? null;
}

export async function obtenerMascotas(
  cliente: Cliente,
  filtros: {
    estado?: EstadoMascota;
    especie?: Especie;
    incluirResueltas?: boolean;
    limite?: number;
  } = {},
): Promise<Mascota[]> {
  let consulta = cliente
    .from("mascotas")
    .select("*")
    .order("fecha_reporte", { ascending: false })
    .limit(filtros.limite ?? 50);

  if (filtros.estado) consulta = consulta.eq("estado", filtros.estado);
  if (filtros.especie) consulta = consulta.eq("especie", filtros.especie);
  if (!filtros.incluirResueltas) consulta = consulta.eq("resuelta", false);

  const { data, error } = await consulta;
  if (error) throw new Error(`No se pudieron cargar los reportes: ${error.message}`);
  return data ?? [];
}

export async function obtenerMisMascotas(cliente: Cliente, userId: string): Promise<Mascota[]> {
  const { data, error } = await cliente
    .from("mascotas")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`No se pudieron cargar tus publicaciones: ${error.message}`);
  return data ?? [];
}

export async function obtenerRefugios(cliente: Cliente): Promise<Refugio[]> {
  const { data, error } = await cliente
    .from("refugios")
    .select("*")
    .order("nombre", { ascending: true });

  if (error) throw new Error(`No se pudieron cargar los refugios: ${error.message}`);
  return data ?? [];
}

export async function obtenerPerfil(
  cliente: Cliente,
  userId: string,
): Promise<Perfil | null> {
  const { data, error } = await cliente
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw new Error(`No se pudo cargar el perfil: ${error.message}`);
  return data;
}

export async function obtenerNotificaciones(
  cliente: Cliente,
  userId: string,
): Promise<Notificacion[]> {
  const { data, error } = await cliente
    .from("notificaciones")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) throw new Error(`No se pudieron cargar las notificaciones: ${error.message}`);
  return data ?? [];
}

/** Inserta un reporte; `ubicacion` se envía como EWKT (SRID=4326;POINT(lng lat)). */
export async function crearReporteMascota(
  cliente: Cliente,
  userId: string,
  datos: DatosReporteMascota,
): Promise<Mascota> {
  const { data, error } = await cliente
    .from("mascotas")
    .insert({
      user_id: userId,
      nombre: datos.nombre,
      especie: datos.especie,
      raza: datos.raza || null,
      color: datos.color || null,
      edad: datos.edad || null,
      sexo: datos.sexo,
      descripcion: datos.descripcion,
      estado: datos.estado,
      urgente: datos.urgente,
      ubicacion_texto: datos.ubicacion_texto,
      ubicacion: `SRID=4326;POINT(${datos.longitud} ${datos.latitud})`,
      foto_url: datos.foto_url ?? null,
    })
    .select("*")
    .single();

  if (error) throw new Error(`No se pudo publicar el reporte: ${error.message}`);

  // Registro de apertura en `reportes`; el trigger de Fase 2 no notifica a terceros.
  const { error: errorReporte } = await cliente.from("reportes").insert({
    mascota_id: data.id,
    user_id: userId,
    tipo: datos.estado === "encontrada" ? "avistamiento" : "pista",
    descripcion:
      datos.estado === "encontrada"
        ? `Hallazgo reportado: ${datos.descripcion}`
        : `Reporte de mascota perdida: ${datos.descripcion}`,
    estado: "activo",
  });

  if (errorReporte) {
    // Se elimina la mascota recién creada para no dejar un reporte inconsistente.
    await cliente.from("mascotas").delete().eq("id", data.id);
    throw new Error(`No se pudo registrar el reporte inicial: ${errorReporte.message}`);
  }

  return data;
}

/** Envía un mensaje mediado: el teléfono del publicador nunca se expone públicamente. */
export async function crearMensajeContacto(
  cliente: Cliente,
  userId: string,
  mascotaId: string,
  datos: DatosMensajeContacto,
): Promise<void> {
  const { error } = await cliente.from("reportes").insert({
    mascota_id: mascotaId,
    user_id: userId,
    tipo: "contacto",
    descripcion: datos.descripcion,
    contacto: datos.contacto?.trim() || null,
    estado: "activo",
  });

  if (error) throw new Error(`No se pudo enviar el mensaje: ${error.message}`);
}

/** Solo el dueño (verificado por RLS y por la RPC SECURITY INVOKER) puede cerrar el reporte. */
export async function marcarComoReunida(
  cliente: Cliente,
  mascotaId: string,
): Promise<boolean> {
  const { data, error } = await cliente.rpc("marcar_mascota_reunida", {
    p_mascota_id: mascotaId,
  });

  if (error) throw new Error(`No se pudo cerrar el reporte: ${error.message}`);
  return Boolean(data);
}

export async function eliminarMascota(cliente: Cliente, mascotaId: string): Promise<void> {
  const { error } = await cliente.from("mascotas").delete().eq("id", mascotaId);
  if (error) throw new Error(`No se pudo eliminar el reporte: ${error.message}`);
}

export async function guardarPerfil(
  cliente: Cliente,
  userId: string,
  datos: DatosPerfil,
  avatarUrl?: string | null,
): Promise<Perfil> {
  const cambios: Partial<Perfil> = {
    nombre: datos.nombre,
    telefono: datos.telefono?.trim() || null,
    direccion: datos.direccion?.trim() || null,
  };
  if (avatarUrl !== undefined) cambios.avatar_url = avatarUrl;

  const { data, error } = await cliente
    .from("profiles")
    .update(cambios)
    .eq("id", userId)
    .select("*")
    .single();

  if (error) throw new Error(`No se pudo guardar el perfil: ${error.message}`);
  return data;
}

export async function marcarNotificacionLeida(
  cliente: Cliente,
  notificacionId: string,
): Promise<void> {
  const { error } = await cliente
    .from("notificaciones")
    .update({ leida: true })
    .eq("id", notificacionId);

  if (error) throw new Error(`No se pudo marcar la notificación: ${error.message}`);
}

/** Mensajes de contacto recibidos en las publicaciones del usuario (RLS limita la lectura). */
export async function obtenerMensajesRecibidos(
  cliente: Cliente,
  mascotasIds: string[],
): Promise<MensajeRecibido[]> {
  if (mascotasIds.length === 0) return [];

  const { data, error } = await cliente
    .from("reportes")
    .select("*")
    .eq("tipo", "contacto")
    .in("mascota_id", mascotasIds)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw new Error(`No se pudieron cargar los mensajes: ${error.message}`);
  const mensajes = data ?? [];

  const { data: mascotas } = await cliente
    .from("mascotas")
    .select("id, nombre, foto_url")
    .in("id", mascotasIds);

  const porId = new Map((mascotas ?? []).map((m) => [m.id, m]));

  return mensajes.map((mensaje) => ({
    ...mensaje,
    mascota_nombre: porId.get(mensaje.mascota_id)?.nombre ?? null,
    mascota_foto_url: porId.get(mensaje.mascota_id)?.foto_url ?? null,
  }));
}
