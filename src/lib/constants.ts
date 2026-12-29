import type { Especie, EstadoMascota, Sexo } from "@/types/domain";

export const APP_NAME = "GuauWay";

/** Centro inicial del mapa: Santa Marta, Colombia (heredado de la experiencia inicial). */
export const MAPA_CENTRO = { lat: 11.2408, lng: -74.199 } as const;
export const MAPA_ZOOM = 13;

export const BUCKETS = {
  mascotas: "mascotas",
  avatars: "avatars",
} as const;

export const ESPECIES: { value: Especie; label: string }[] = [
  { value: "perro", label: "Perro" },
  { value: "gato", label: "Gato" },
  { value: "otro", label: "Otro" },
];

export const SEXOS: { value: Sexo; label: string }[] = [
  { value: "macho", label: "Macho" },
  { value: "hembra", label: "Hembra" },
  { value: "desconocido", label: "No especificado" },
];

export const ESTADOS: { value: EstadoMascota; label: string }[] = [
  { value: "perdida", label: "Perdida" },
  { value: "encontrada", label: "Encontrada" },
];

export const DISTANCIAS_KM = [1, 5, 10, 25, 50] as const;
export const RADIOS_REFUGIO_KM = [5, 10, 20] as const;
export const SERVICIOS_REFUGIO = [
  "Adopción",
  "Veterinario",
  "Hospedaje temporal",
  "Donaciones",
] as const;

/** Sistema de diseño editorial cálido de GuauWay · Modo claro (fuente de verdad en AGENTS.md). */
export const PALETA = {
  arena: "#FAF7F2",
  papel: "#FFFFFF",
  borde: "#EAE4DC",
  tinta: "#1C1917",
  tintaSuave: "#6B625A",
  terracota: "#E85D3F",
  terracotaOscuro: "#A63A22",
  terracotaSuave: "#FCECE7",
  bosque: "#1E6B52",
  bosqueSuave: "#E6F2ED",
  ambar: "#D97706",
  ambarSuave: "#FDF3E3",
  arenaOscuro: "#F1EAE0",
} as const;

/** Sistema dual · Modo oscuro (carbón cálido de lujo). */
export const PALETA_OSCURA = {
  arena: "#11100F",
  papel: "#1B1917",
  superficie: "#24211E",
  borde: "rgba(255,255,255,0.08)",
  tinta: "#F5F2ED",
  tintaSuave: "#B8AFA4",
  terracota: "#FF6B4A",
  terracotaTexto: "#FF967C",
  bosque: "#34D399",
  ambar: "#FBBF24",
} as const;

/** Proveedor único de tiles: OpenStreetMap, 100% gratuito y sin API key. */
export const TILES_OSM = {
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
} as const;

export const RUTAS = {
  inicio: "/",
  perdidos: "/perdidos",
  encontrados: "/encontrados",
  mapa: "/mapa",
  publicar: "/publicar",
  perfil: "/perfil",
  refugios: "/refugios",
  recursos: "/recursos",
  privacidad: "/privacidad",
  login: "/login",
} as const;
