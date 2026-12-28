import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type {
  EstadoMascota,
  Especie,
  Mascota,
  MascotaCercana,
  Perfil,
  Refugio,
} from "@/types/domain";
import type { DatosReporteMascota } from "@/lib/validation";

type Cliente = SupabaseClient<Database>;

export interface OpcionesCercanas {
  lat: number;
  lng: number;
  radioKm?: number;
  estado?: EstadoMascota;
  especie?: Especie;
  limite?: number;
}

export async function obtenerMascotasCercanas(
  cliente: Cliente,
  opciones: OpcionesCercanas,
): Promise<MascotaCercana[]> {
  const { data, error } = await cliente.rpc("buscar_mascotas_cercanas", {
    lat: opciones.lat,
    lng: opciones.lng,
    radio_m: Math.round((opciones.radioKm ?? 5) * 1000),
    tipo: opciones.estado ?? null,
    especie: opciones.especie ?? null,
    limite: opciones.limite ?? 50,
  });

  if (error) throw new Error(`No se pudieron cargar las mascotas cercanas: ${error.message}`);
  return data ?? [];
}

export async function obtenerMascotas(
  cliente: Cliente,
  filtros: { estado?: EstadoMascota; especie?: Especie; limite?: number } = {},
): Promise<Mascota[]> {
  let consulta = cliente
    .from("mascotas")
    .select("*")
    .order("fecha_reporte", { ascending: false })
    .limit(filtros.limite ?? 50);

  if (filtros.estado) consulta = consulta.eq("estado", filtros.estado);
  if (filtros.especie) consulta = consulta.eq("especie", filtros.especie);

  const { data, error } = await consulta;
  if (error) throw new Error(`No se pudieron cargar los reportes: ${error.message}`);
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
  return data;
}
