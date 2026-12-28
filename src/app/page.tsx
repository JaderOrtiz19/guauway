import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Heart,
  MapPin,
  PawPrint,
  ShieldCheck,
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
    fondo: "bg-terracota-suave text-terracota-oscuro",
  },
  {
    href: RUTAS.encontrados,
    titulo: "Mascotas encontradas",
    descripcion: "Comprueba si alguien reportó haber encontrado a tu mascota.",
    Icono: Heart,
    fondo: "bg-bosque-suave text-bosque",
  },
  {
    href: RUTAS.mapa,
    titulo: "Mapa interactivo",
    descripcion: "Explora reportes geolocalizados y refugios en OpenStreetMap.",
    Icono: MapPin,
    fondo: "bg-ambar-suave text-ambar",
  },
  {
    href: RUTAS.refugios,
    titulo: "Refugios y apoyo",
    descripcion: "Adopción, veterinaria, hospedaje temporal y donaciones.",
    Icono: ShieldCheck,
    fondo: "bg-arena-oscuro text-tinta",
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
      radioKm: 50,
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
        <div className="tarjeta flex items-center gap-3.5 p-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-terracota-suave text-terracota">
            <PawPrint className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-display text-2xl font-semibold text-tinta">{perdidas}</p>
            <p className="text-xs font-medium text-tinta-suave">Reportes activos de pérdida</p>
          </div>
        </div>
        <div className="tarjeta flex items-center gap-3.5 p-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-bosque-suave text-bosque">
            <Heart className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-display text-2xl font-semibold text-tinta">{encontradas}</p>
            <p className="text-xs font-medium text-tinta-suave">Hallazgos activos</p>
          </div>
        </div>
        <Link
          href={RUTAS.mapa}
          className="tarjeta group flex items-center gap-3.5 p-4 transition-colors hover:border-terracota/40"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-ambar-suave text-ambar">
            <Compass className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-tinta group-hover:text-terracota-oscuro">
              Ver en el mapa
            </p>
            <p className="text-xs text-tinta-suave">Santa Marta y alrededores</p>
          </div>
          <ArrowRight className="ml-auto size-4 shrink-0 text-terracota transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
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
            <MascotaCard key={mascota.id} mascota={mascota} prioridad={indice < 3} />
          ))}
        </div>
      )}
    </ListadoEnVivo>
  );
}

export default function PaginaInicio() {
  return (
    <div className="space-y-14 sm:space-y-16">
      <section className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        <div className="space-y-6">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-terracota-oscuro">
            <span className="h-px w-7 bg-terracota" aria-hidden="true" />
            Un mapa para volver a casa
          </p>
          <h1 className="text-display text-[2.65rem] font-semibold leading-[1.04] tracking-tight text-tinta sm:text-6xl">
            Cada mascota tiene un camino de regreso.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-tinta-suave sm:text-lg">
            GuauWay reúne reportes de mascotas perdidas y encontradas con foto y ubicación exacta
            para que vecinos, familias y refugios puedan ayudarse en tiempo real.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href={RUTAS.publicar} className="boton-primario min-h-12 px-5">
              Publicar un reporte
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link href={RUTAS.mapa} className="boton-secundario min-h-12 px-5">
              <Compass className="size-4 text-terracota" aria-hidden="true" />
              Explorar el mapa
            </Link>
          </div>
        </div>

        <div className="tarjeta relative overflow-hidden p-6 sm:p-7">
          <span
            className="pointer-events-none absolute -right-10 -top-12 size-44 rounded-full bg-terracota-suave/80"
            aria-hidden="true"
          />
          <div className="relative space-y-5">
            <div className="flex size-12 items-center justify-center rounded-2xl rounded-br-md bg-terracota text-white shadow-[0_6px_16px_-6px_rgba(232,93,63,0.8)]">
              <PawPrint className="size-6" strokeWidth={2.1} aria-hidden="true" />
            </div>
            <h2 className="text-display text-2xl font-semibold leading-snug text-tinta">
              Una pista a tiempo hace la diferencia.
            </h2>
            <p className="text-sm leading-relaxed text-tinta-suave">
              Publica con foto, raza y el punto exacto del avistamiento. Quien te encuentre puede
              escribirte sin exponer datos personales en el tablero público.
            </p>
            <div className="flex flex-wrap gap-2 border-t border-borde pt-4 text-xs font-semibold text-tinta-suave">
              <span className="rounded-full bg-arena px-3 py-1.5">Fotos reales</span>
              <span className="rounded-full bg-arena px-3 py-1.5">Mapa de cercanía</span>
              <span className="rounded-full bg-arena px-3 py-1.5">Contacto privado</span>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="accesos-rapidos" className="space-y-5">
        <h2 id="accesos-rapidos" className="text-display text-2xl font-semibold text-tinta sm:text-3xl">
          ¿Cómo podemos ayudar hoy?
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ACCESOS.map(({ href, titulo, descripcion, Icono, fondo }) => (
            <Link
              key={href}
              href={href}
              className="tarjeta group flex flex-col gap-3 p-5 transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-terracota/40 hover:shadow-[0_18px_34px_-26px_rgba(28,25,23,0.5)]"
            >
              <span className={`flex size-11 items-center justify-center rounded-2xl ${fondo}`}>
                <Icono className="size-5" aria-hidden="true" />
              </span>
              <h3 className="text-base font-semibold text-tinta group-hover:text-terracota-oscuro">
                {titulo}
              </h3>
              <p className="text-sm leading-relaxed text-tinta-suave">{descripcion}</p>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="reportes-recientes" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-medium text-terracota-oscuro">
              <span className="h-px w-5 bg-terracota" aria-hidden="true" />
              En vivo · Santa Marta
            </p>
            <h2 id="reportes-recientes" className="text-display text-2xl font-semibold text-tinta sm:text-3xl">
              Reportes recientes
            </h2>
          </div>
          <Link
            href={RUTAS.perdidos}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracota-oscuro hover:underline"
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
        className="tarjeta space-y-6 p-6 sm:p-8 lg:p-10"
      >
        <div className="max-w-xl space-y-2">
          <p className="inline-flex items-center gap-2 text-sm font-medium text-terracota-oscuro">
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
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-terracota-suave text-sm font-bold text-terracota-oscuro">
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
