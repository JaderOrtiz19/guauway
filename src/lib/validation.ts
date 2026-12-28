import { z } from "zod";

export const esquemaReporteMascota = z
  .object({
    nombre: z.string().trim().min(1, "Escribe el nombre de la mascota").max(120),
    especie: z.enum(["perro", "gato", "otro"]),
    raza: z.string().trim().max(100).optional().or(z.literal("")),
    color: z.string().trim().max(80).optional().or(z.literal("")),
    edad: z.string().trim().max(40).optional().or(z.literal("")),
    sexo: z.enum(["macho", "hembra", "desconocido"]).default("desconocido"),
    descripcion: z
      .string()
      .trim()
      .min(10, "Describe algunos detalles para ayudar a identificarla")
      .max(2000),
    estado: z.enum(["perdida", "encontrada"]),
    urgente: z.boolean().default(false),
    ubicacion_texto: z.string().trim().min(3, "Indica el lugar").max(250),
    latitud: z.coerce.number().min(-90).max(90),
    longitud: z.coerce.number().min(-180).max(180),
    foto_url: z.string().url().nullable().optional(),
  })
  .strict();

export type DatosReporteMascota = z.infer<typeof esquemaReporteMascota>;

export const esquemaPerfil = z
  .object({
    nombre: z.string().trim().min(1, "Escribe tu nombre").max(100),
    telefono: z.string().trim().max(40).optional().or(z.literal("")),
    direccion: z.string().trim().max(250).optional().or(z.literal("")),
  })
  .strict();

export type DatosPerfil = z.infer<typeof esquemaPerfil>;
