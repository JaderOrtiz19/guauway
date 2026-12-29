import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Heart, LifeBuoy, ShieldCheck } from "lucide-react";
import { RUTAS } from "@/lib/constants";
import { PageHeader } from "@/components/ui/PageHeader";

const GUNAS = [
  {
    titulo: "Si tu mascota se perdió",
    texto:
      "Publica un reporte con una foto reciente, describe señales distintivas y marca el punto exacto donde se escapó. Comparte el enlace con vecinos y refugios cercanos.",
    Icono: Heart,
    fondo: "bg-terracota-suave text-terracota-texto",
    href: RUTAS.publicar,
    accion: "Publicar un reporte",
  },
  {
    titulo: "Si encontraste una mascota",
    texto:
      "Toma una foto sin acercarte demasiado, anota la ubicación y revisa primero los reportes de mascotas perdidas antes de publicar un aviso de hallazgo.",
    Icono: LifeBuoy,
    fondo: "bg-bosque-suave text-bosque",
    href: RUTAS.perdidos,
    accion: "Revisar mascotas perdidas",
  },
  {
    titulo: "Seguridad y privacidad",
    texto:
      "Nunca compartas contraseñas ni datos personales de terceros. Los mensajes pasan solo a quien publicó el reporte: tu teléfono y correo no se muestran públicamente.",
    Icono: ShieldCheck,
    fondo: "bg-ambar-suave text-ambar-texto",
    href: RUTAS.refugios,
    accion: "Ver refugios verificados",
  },
] as const;

const CONSEJOS = [
  "Coloca una foto clara de hoy, de cuerpo completo y con buena luz.",
  "Menciona collar, cicatrices, manchas y si responde a su nombre.",
  "Actualiza el punto del mapa si recibes nuevas pistas.",
  "Cuando vuelva a casa, marca el reporte como reunida para cerrar la búsqueda.",
] as const;

export const metadata: Metadata = {
  title: "Recursos",
  description: "Guías prácticas para prevenir pérdidas y actuar cuando una mascota desaparece.",
};

export default function PaginaRecursos() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Guías de la comunidad"
        title="Recursos para volver a casa"
        description="Consejos sencillos que aumentan las probabilidades de un reencuentro seguro."
      />

      <div className="grid gap-4 md:grid-cols-3">
        {GUNAS.map(({ titulo, texto, Icono, fondo, href, accion }) => (
          <article key={titulo} className="tarjeta flex flex-col gap-4 p-6">
            <span className={`flex size-11 items-center justify-center rounded-2xl ${fondo}`}>
              <Icono className="size-5" aria-hidden="true" />
            </span>
            <h2 className="text-display text-xl font-semibold text-tinta">{titulo}</h2>
            <p className="flex-1 text-sm leading-relaxed text-tinta-suave">{texto}</p>
            <Link
              href={href}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracota-oscuro hover:underline"
            >
              {accion}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>

      <section className="tarjeta space-y-5 p-6 sm:p-8">
        <h2 className="text-display text-2xl font-semibold text-tinta">
          Antes de publicar, revisa estos detalles
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {CONSEJOS.map((consejo, indice) => (
            <li key={consejo} className="flex gap-3 text-sm leading-relaxed text-tinta-suave">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-terracota-suave text-xs font-bold text-terracota-oscuro">
                {indice + 1}
              </span>
              {consejo}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
