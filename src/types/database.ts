import type {
  Mascota,
  MascotaCercana,
  Notificacion,
  Perfil,
  Refugio,
  Reporte,
} from "@/types/domain";

type Table<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type Opcional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type Database = {
  public: {
    Tables: {
      profiles: Table<
        Perfil,
        Opcional<Perfil, "telefono" | "direccion" | "avatar_url" | "created_at" | "updated_at">,
        Partial<Perfil>
      >;
      mascotas: Table<
        Mascota,
        Opcional<
          Mascota,
          | "id"
          | "raza"
          | "color"
          | "edad"
          | "sexo"
          | "urgente"
          | "foto_url"
          | "fecha_reporte"
          | "created_at"
          | "updated_at"
        >,
        Partial<Mascota>
      >;
      reportes: Table<
        Reporte,
        Opcional<Reporte, "id" | "estado" | "created_at" | "updated_at">,
        Partial<Reporte>
      >;
      notificaciones: Table<
        Notificacion,
        Opcional<
          Notificacion,
          "id" | "mascota_id" | "reporte_id" | "tipo" | "leida" | "created_at"
        >,
        Partial<Notificacion>
      >;
      refugios: Table<
        Refugio,
        Opcional<
          Refugio,
          | "id"
          | "descripcion"
          | "telefono"
          | "email"
          | "sitio_web"
          | "servicios"
          | "foto_url"
          | "verificado"
          | "created_at"
          | "updated_at"
        >,
        Partial<Refugio>
      >;
    };
    Views: Record<string, never>;
    Functions: {
      buscar_mascotas_cercanas: {
        Args: {
          lat: number;
          lng: number;
          radio_m?: number;
          tipo?: string | null;
          especie?: string | null;
          limite?: number;
        };
        Returns: MascotaCercana[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
