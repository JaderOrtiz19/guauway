export type Especie = "perro" | "gato" | "otro";
export type Sexo = "macho" | "hembra" | "desconocido";
export type EstadoMascota = "perdida" | "encontrada";
export type TipoReporte = "avistamiento" | "pista" | "contacto" | "cierre";
export type EstadoReporte = "activo" | "resuelto" | "descartado";
export type TipoNotificacion = "sistema" | "avistamiento" | "mensaje" | "cierre";

export type Perfil = {
  id: string;
  nombre: string;
  telefono: string | null;
  direccion: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Mascota = {
  id: string;
  user_id: string;
  nombre: string;
  especie: Especie;
  raza: string | null;
  color: string | null;
  edad: string | null;
  sexo: Sexo | null;
  descripcion: string;
  estado: EstadoMascota;
  urgente: boolean;
  resuelta: boolean;
  resuelta_en: string | null;
  foto_url: string | null;
  ubicacion_texto: string;
  /** Coordenadas en formato EWKT para PostGIS */
  ubicacion: string | null;
  fecha_reporte: string;
  created_at: string;
  updated_at: string;
};

export type MascotaCercana = {
  id: string;
  nombre: string;
  especie: Especie;
  raza: string | null;
  color: string | null;
  edad: string | null;
  sexo: Sexo | null;
  descripcion: string;
  estado: EstadoMascota;
  urgente: boolean;
  resuelta: boolean;
  resuelta_en: string | null;
  foto_url: string | null;
  ubicacion_texto: string;
  latitud: number;
  longitud: number;
  distancia_m: number | null;
  fecha_reporte: string;
  user_id: string;
};

export type Reporte = {
  id: string;
  mascota_id: string;
  user_id: string;
  tipo: TipoReporte;
  descripcion: string;
  contacto: string | null;
  estado: EstadoReporte;
  created_at: string;
  updated_at: string;
};

export type MensajeRecibido = Reporte & {
  mascota_nombre: string | null;
  mascota_foto_url: string | null;
};

export type Notificacion = {
  id: string;
  user_id: string;
  mascota_id: string | null;
  reporte_id: string | null;
  titulo: string;
  mensaje: string;
  tipo: TipoNotificacion;
  leida: boolean;
  created_at: string;
};

export type Refugio = {
  id: string;
  nombre: string;
  descripcion: string | null;
  direccion: string;
  telefono: string | null;
  email: string | null;
  sitio_web: string | null;
  servicios: string[];
  foto_url: string | null;
  verificado: boolean;
  /** Coordenadas en formato EWKT para PostGIS */
  ubicacion: string | null;
  created_at: string;
  updated_at: string;
};

export type FiltrosMascotas = {
  especie?: Especie | "";
  distanciaKm?: number;
  urgente?: boolean;
  q?: string;
};

export type PuntoMapa = {
  lat: number;
  lng: number;
  id?: string;
  etiqueta?: string;
  estado?: EstadoMascota;
  urgente?: boolean;
  resuelta?: boolean;
  foto_url?: string | null;
};
