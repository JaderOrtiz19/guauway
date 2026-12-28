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
  foto_url: string | null;
  ubicacion_texto: string;
  latitud: number;
  longitud: number;
  distancia_m: number;
  fecha_reporte: string;
  user_id: string;
};

export type Reporte = {
  id: string;
  mascota_id: string;
  user_id: string;
  tipo: TipoReporte;
  descripcion: string;
  estado: EstadoReporte;
  created_at: string;
  updated_at: string;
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
  ubicacion: string | null;
  created_at: string;
  updated_at: string;
};

export type FiltrosMascotas = {
  especie?: Especie | "";
  distanciaKm?: 1 | 5 | 10;
  fecha?: "hoy" | "semana" | "mes" | "todos";
  urgente?: boolean;
};

export type PuntoMapa = {
  lat: number;
  lng: number;
  etiqueta?: string;
  estado?: EstadoMascota;
  urgente?: boolean;
};
