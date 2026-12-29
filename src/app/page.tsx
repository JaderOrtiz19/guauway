import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Heart,
  MapPin,
  PawPrint,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { MAPA_CENTRO, RUTAS } from "@/lib/constants";
import { crearClienteServidor } from "@/lib/supabase/server";
import { obtenerMascotasCercanas } from "@/lib/supabase/queries";
import { MascotaCard } from "@/components/mascotas/MascotaCard";
import { ListadoEnVivo } from "@/components/mascotas/ListadoEnVivo";
import { EmptyState } from "@/components/ui/EmptyState";
import { Cargando } from "@/components/ui/Cargando";

const ACCESOS = [
  {
    href: RUTAS.perdidos,
    titulo: "Mascotas perdidas",
    descripcion: "Revisa los reportes recientes y ayuda a reunirlas con su familia.",
    Icono: PawPrint,
    clase: "md:col-span-5",
    halo: "bg-terracota-suave",
    icono: "bg-terracota-cta text-on-terracota",
    acento: "group-hover:text-terracota-texto",
  },
  {
    href: RUTAS.encontrados,
    titulo: "Mascotas encontradas",
    descripcion: "Comprueba si alguien reportó haber encontrado a tu mascota.",
    Icono: Heart,
    clase: "md:col-span-4",
    halo: "bg-bosque-suave",
    icono: "bg-bosque-cta text-on-bosque",
    acento: "group-hover:text-bosque-texto",
  },
  {
    href: RUTAS.mapa,
    titulo: "Mapa interactivo",
    descripcion: "Explora reportes geolocalizados en el mapa.",
    Icono: MapPin,
    clase: "md:col-span-3",
    halo: "bg-ambar-suave",
    icono: "bg-ambar-cta text-on-ambar",
    acento: "group-hover:text-ambar-texto",
  },
  {
    href: RUTAS.refugios,
    titulo: "Refugios y apoyo",
    descripcion: "Adopción, veterinaria, hospedaje temporal y donaciones cerca de ti.",
    Icono: ShieldCheck,
    clase: "md:col-span-12",
    halo: "bg-bosque-suave",
    icono: "bg-superficie text-bosque-texto",
    acento: "group-hover:text-bosque-texto",
  },
] as const;

const PASOS = [
  {
    titulo: "Publica con foto y ubicación",
    detalle:
      "Cuéntanos cómo es, añade una foto y señala en el mapa el punto donde se vio por última vez.",
  },
  {
    titulo: "Explora cerca de ti",
    detalle:
      "Filtra por especie, distancia o urgencia, o abre el mapa para ver todos los reportes a la vez.",
  },
  {
    titulo: "Habla en privado y reúnelos",
    detalle:
      "Los mensajes llegan solo a quien publicó; cuando aparece, marca el reporte como reunida.",
  },
] as const;

async function ReportesRecientes() {
  const cliente = await crearClienteServidor();
  const [todos, conteoPerdidas, conteoEncontradas] = await Promise.all([
    obtenerMascotasCercanas(cliente, {
      lat: MAPA_CENTRO.lat,
      lng: MAPA_CENTRO.lng,
      limite: 6,
    }),
    cliente
      .from("mascotas")
      .select("*", { count: "exact", head: true })
      .eq("resuelta", false)
      .eq("estado", "perdida"),
    cliente
      .from("mascotas")
      .select("*", { count: "exact", head: true })
      .eq("resuelta", false)
      .eq("estado", "encontrada"),
  ]);

  const perdidas = conteoPerdidas.count ?? 0;
  const encontradas = conteoEncontradas.count ?? 0;

  return (
    <ListadoEnVivo>
      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        <div className="tarjeta borde-luz flex items-center gap-3.5 p-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl rounded-br-md bg-terracota-suave text-terracota-texto">
            <PawPrint className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-display text-2xl font-semibold text-tinta">{perdidas}</p>
            <p className="text-xs font-medium text-tinta-suave">Reportes activos de pérdida</p>
          </div>
        </div>
        <div className="tarjeta borde-luz flex items-center gap-3.5 p-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl rounded-br-md bg-bosque-suave text-bosque-texto">
            <Heart className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-display text-2xl font-semibold text-tinta">{encontradas}</p>
            <p className="text-xs font-medium text-tinta-suave">Hallazgos activos</p>
          </div>
        </div>
        <Link
          href={RUTAS.mapa}
          className="tarjeta borde-luz group flex items-center gap-3.5 p-4 transition-[border-color,transform] hover:-translate-y-0.5 hover:border-terracota/40"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl rounded-br-md bg-ambar-suave text-ambar-texto">
            <Compass className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-tinta group-hover:text-terracota-texto">
              Ver en el mapa
            </p>
            <p className="text-xs text-tinta-suave">Santa Marta y alrededores</p>
          </div>
          <ArrowRight
            className="ml-auto size-4 shrink-0 text-terracota transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>

      {todos.length === 0 ? (
        <EmptyState
          titulo="Santa Marta aún está esperando su primer reporte"
          descripcion="Si una mascota se perdió o encontraste una, publicarla toma menos de dos minutos y puede cambiar el día de una familia."
          accion={
            <Link href={RUTAS.publicar} className="boton-primario min-h-11">
              Publicar el primer reporte
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {todos.map((mascota, indice) => (
            <MascotaCard
              key={mascota.id}
              mascota={mascota}
              prioridad={indice < 3}
              indice={indice}
            />
          ))}
        </div>
      )}
    </ListadoEnVivo>
  );
}

export default function PaginaInicio() {
  return (
    <div className="space-y-14 pb-4 sm:space-y-16">
      {/* Hero editorial asimétrico: tipografía de carácter + buscador + pieza de comunidad */}
      <section className="textura-puntos textura-luz relative overflow-hidden rounded-[2rem] border border-borde bg-papel p-6 shadow-[0_30px_70px_-55px_var(--gw-sombra-fuerte)] sm:p-10 lg:p-14">
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full border border-terracota/15"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full border border-terracota/10"
          aria-hidden="true"
        />

        <div className="relative grid items-end gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2.5 rounded-full border border-borde-fuerte bg-cristal-fuerte px-3.5 py-1.5 text-xs font-semibold text-tinta shadow-sm backdrop-blur-md">
              <span className="punto-vivo relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex size-full rounded-full bg-bosque opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-bosque" />
              </span>
              Comunidad activa en Santa Marta · en vivo
            </p>

            <h1 className="text-display text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.03em] text-tinta sm:text-6xl lg:text-[4.35rem]">
              Cada mascota tiene un{" "}
              <em className="font-normal italic text-terracota-texto">camino de regreso.</em>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-tinta-suave sm:text-lg">
              GuauWay reúne reportes de mascotas perdidas y encontradas con foto y ubicación exacta
              para que vecinos, familias y refugios puedan ayudarse en tiempo real.
            </p>

            <form
              action={RUTAS.perdidos}
              method="get"
              role="search"
              className="borde-luz flex w-full max-w-xl items-center gap-2 rounded-2xl border border-borde-fuerte bg-cristal-fuerte p-1.5 pl-4 shadow-[0_12px_30px_-22px_var(--gw-sombra-fuerte)] backdrop-blur-md"
            >
              <Search className="size-4 shrink-0 text-terracota" aria-hidden="true" />
              <label htmlFor="busqueda-inicio" className="sr-only">
                Buscar mascota por nombre, raza, color o barrio
              </label>
              <input
                id="busqueda-inicio"
                name="q"
                type="search"
                placeholder="Busca por nombre, raza o barrio…"
                autoComplete="off"
                className="min-h-10 min-w-0 flex-1 bg-transparent text-sm text-tinta placeholder:text-tinta-suave focus:outline-none"
              />
              <button type="submit" className="boton-primario min-h-10 rounded-xl px-4 text-sm">
                Buscar
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
              <Link
                href={RUTAS.publicar}
                className="inline-flex items-center gap-1.5 text-terracota-texto hover:underline"
              >
                Publicar un reporte
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href={RUTAS.mapa}
                className="inline-flex items-center gap-1.5 text-tinta-suave hover:text-tinta"
              >
                <Compass className="size-4 text-terracota" aria-hidden="true" />
                Explorar el mapa
              </Link>
            </div>
          </div>

          {/* Pieza editorial: brújula del regreso, sin fotografías ficticias */}
          <div className="tarjeta borde-luz relative flex min-h-64 flex-col justify-between overflow-hidden p-6 sm:p-7">
            <div
              className="pointer-events-none absolute -bottom-16 -right-16 size-64 rounded-full border border-terracota/20"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-6 -right-6 size-44 rounded-full border border-terracota/15"
              aria-hidden="true"
            />
            <div className="relative flex items-start justify-between gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl rounded-br-md bg-terracota-cta text-on-terracota shadow-[0_10px_22px_-10px_var(--gw-terracota)]">
                <PawPrint className="size-6" strokeWidth={2.1} aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-borde bg-cristal-fuerte px-2.5 py-1 text-[11px] font-semibold text-tinta-suave backdrop-blur-md">
                <Sparkles className="size-3 text-terracota" aria-hidden="true" />
                Cerca de ti
              </span>
            </div>

            <div className="relative space-y-3 pt-8">
              <h2 className="text-display text-2xl font-semibold leading-snug text-tinta sm:text-[1.7rem]">
                Una pista a tiempo hace la diferencia.
              </h2>
              <p className="text-sm leading-relaxed text-tinta-suave">
                Publica con foto, raza y el punto exacto del avistamiento. Quien te encuentre puede
                escribirte sin exponer datos personales en el tablero público.
              </p>
              <div className="flex flex-wrap gap-2 border-t border-borde pt-4 text-[11px] font-semibold text-tinta-suave">
                <span className="rounded-full bg-superficie px-2.5 py-1">Fotos reales</span>
                <span className="rounded-full bg-superficie px-2.5 py-1">Mapa de cercanía</span>
                <span className="rounded-full bg-superficie px-2.5 py-1">Contacto privado</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento-grid de accesos con profundidad y textura sutil */}
      <section aria-labelledby="accesos-rapidos" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-terracota-texto">
              <span className="h-px w-5 bg-terracota" aria-hidden="true" />
              Explora GuauWay
            </p>
            <h2 id="accesos-rapidos" className="text-display text-2xl font-semibold text-tinta sm:text-3xl">
              ¿Cómo podemos ayudar hoy?
            </h2>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-12">
          {ACCESOS.map(({ href, titulo, descripcion, Icono, clase, halo, icono, acento }) => (
            <Link
              key={href}
              href={href}
              className={`tarjeta borde-luz group relative flex flex-col gap-3 overflow-hidden p-5 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-terracota/40 hover:shadow-[0_24px_44px_-30px_var(--gw-sombra-fuerte)] ${clase}`}
            >
              <span
                className={`pointer-events-none absolute -right-10 -top-12 size-40 rounded-full ${halo} opacity-70 blur-2xl transition-opacity duration-300 group-hover:opacity-100`}
                aria-hidden="true"
              />
              <span
                className={`relative flex size-11 items-center justify-center rounded-2xl rounded-br-md shadow-sm ${icono}`}
              >
                <Icono className="size-5" aria-hidden="true" />
              </span>
              <div className="relative space-y-1">
                <h3 className={`flex items-center gap-2 text-base font-semibold text-tinta ${acento}`}>
                  {titulo}
                  <ArrowRight
                    className="size-4 text-terracota opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </h3>
                <p className="text-sm leading-relaxed text-tinta-suave">{descripcion}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Vista previa de reportes recientes (SSR + Realtime) */}
      <section aria-labelledby="reportes-recientes" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-terracota-texto">
              <span className="h-px w-5 bg-terracota" aria-hidden="true" />
              En vivo · Santa Marta
            </p>
            <h2 id="reportes-recientes" className="text-display text-2xl font-semibold text-tinta sm:text-3xl">
              Reportes recientes
            </h2>
          </div>
          <Link
            href={RUTAS.perdidos}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracota-texto hover:underline"
          >
            Ver todos los reportes
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <Suspense fallback={<Cargando texto="Cargando reportes recientes…" />}>
          <ReportesRecientes />
        </Suspense>
      </section>

      <section
        aria-labelledby="como-funciona"
        className="tarjeta borde-luz textura-puntos space-y-6 p-6 sm:p-8 lg:p-10"
      >
        <div className="max-w-xl space-y-2">
          <p className="inline-flex items-center gap-2 text-sm font-medium text-terracota-texto">
            <span className="h-px w-5 bg-terracota" aria-hidden="true" />
            Cómo funciona
          </p>
          <h2 id="como-funciona" className="text-display text-2xl font-semibold text-tinta sm:text-3xl">
            Tres pasos, una comunidad atenta
          </h2>
        </div>
        <ol className="grid gap-6 md:grid-cols-3">
          {PASOS.map(({ titulo, detalle }, indice) => (
            <li key={titulo} className="flex gap-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-terracota-suave text-sm font-bold text-terracota-texto">
                {indice + 1}
              </span>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-tinta">{titulo}</h3>
                <p className="text-sm leading-relaxed text-tinta-suave">{detalle}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
