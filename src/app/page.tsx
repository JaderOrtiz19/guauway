import Link from "next/link";
import { ArrowRight, Compass, Heart, MapPin, PawPrint, ShieldCheck } from "lucide-react";
import { RUTAS } from "@/lib/constants";

const ACCESOS = [
  {
    href: RUTAS.perdidos,
    titulo: "Mascotas perdidas",
    descripcion: "Revisa los reportes recientes y ayuda a reunirlas con su familia.",
    Icono: PawPrint,
    color: "bg-red-50 text-guauway-urgent",
  },
  {
    href: RUTAS.encontrados,
    titulo: "Mascotas encontradas",
    descripcion: "Comprueba si alguien ha reportado haber encontrado a tu mascota.",
    Icono: Heart,
    color: "bg-green-50 text-guauway-found",
  },
  {
    href: RUTAS.mapa,
    titulo: "Mapa interactivo",
    descripcion: "Explora reportes geolocalizados y refugios cercanos en OpenStreetMap.",
    Icono: MapPin,
    color: "bg-guauway-primary-soft text-guauway-primary-dark",
  },
  {
    href: RUTAS.refugios,
    titulo: "Refugios y apoyo",
    descripcion: "Encuentra adopción, veterinaria, hospedaje temporal y donaciones.",
    Icono: ShieldCheck,
    color: "bg-orange-50 text-guauway-shelter",
  },
];

const PASOS = [
  {
    titulo: "Publica un reporte",
    detalle: "Indica nombre, especie, descripción y ubicación exacta de la mascota.",
  },
  {
    titulo: "Explora por cercanía",
    detalle: "Filtra por distancia, especie y fecha, o abre el mapa interactivo.",
  },
  {
    titulo: "Comparte y reúnelos",
    detalle: "Los reportes son públicos para que cualquier persona pueda ayudar.",
  },
];

export default function PaginaInicio() {
  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-guauway-primary-dark via-guauway-primary to-guauway-primary px-6 py-12 text-white shadow-lg sm:px-10 sm:py-16">
        <div className="relative z-10 max-w-2xl space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide">
            <PawPrint className="size-3.5" aria-hidden="true" />
            GuauWay
          </span>
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            Cada mascota tiene un camino de regreso a casa.
          </h1>
          <p className="text-base leading-relaxed text-white/90 sm:text-lg">
            GuauWay reúne reportes de mascotas perdidas y encontradas en un solo mapa
            colaborativo para que la comunidad pueda actuar rápido.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={RUTAS.publicar}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-guauway-primary-dark shadow-sm transition-colors hover:bg-guauway-primary-soft"
            >
              Publicar un reporte
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href={RUTAS.mapa}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/40 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <Compass className="size-4" aria-hidden="true" />
              Abrir el mapa
            </Link>
          </div>
        </div>
        <PawPrint
          className="pointer-events-none absolute -bottom-10 -right-8 size-72 text-white/10"
          aria-hidden="true"
        />
      </section>

      <section aria-labelledby="accesos-rapidos" className="space-y-5">
        <h2 id="accesos-rapidos" className="text-xl font-bold text-guauway-ink sm:text-2xl">
          ¿Cómo podemos ayudar hoy?
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ACCESOS.map(({ href, titulo, descripcion, Icono, color }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-guauway-primary/40 hover:shadow-md"
            >
              <span className={`flex size-12 items-center justify-center rounded-xl ${color}`}>
                <Icono className="size-6" aria-hidden="true" />
              </span>
              <h3 className="text-base font-semibold text-guauway-ink group-hover:text-guauway-primary-dark">
                {titulo}
              </h3>
              <p className="text-sm leading-relaxed text-guauway-muted">{descripcion}</p>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="como-funciona" className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 id="como-funciona" className="text-xl font-bold text-guauway-ink sm:text-2xl">
          Así funciona GuauWay
        </h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {PASOS.map(({ titulo, detalle }, indice) => (
            <li key={titulo} className="flex gap-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-guauway-primary-soft text-sm font-bold text-guauway-primary-dark">
                {indice + 1}
              </span>
              <div>
                <h3 className="font-semibold text-guauway-ink">{titulo}</h3>
                <p className="mt-1 text-sm leading-relaxed text-guauway-muted">{detalle}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
