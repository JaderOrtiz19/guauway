import type { Metadata } from "next";
import { LifeBuoy } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";

const GUNAS = [
  {
    titulo: "Si tu mascota se perdió",
    texto: "Publica un reporte con foto reciente, marca distintiva y el punto exacto donde se escapó. Comparte el enlace con vecinos y refugios cercanos.",
  },
  {
    titulo: "Si encontraste una mascota",
    texto: "Toma una foto sin acercarte demasiado, anota la ubicación y revisa los reportes de mascotas perdidas antes de publicar un aviso de hallazgo.",
  },
  {
    titulo: "Seguridad y privacidad",
    texto: "Nunca compartas contraseñas ni datos personales de terceros. Los números de contacto solo se muestran según las políticas de privacidad de GuauWay.",
  },
];

export const metadata: Metadata = {
  title: "Recursos",
  description: "Guías prácticas para prevenir pérdidas y actuar cuando una mascota desaparece.",
};

export default function PaginaRecursos() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ayuda"
        title="Recursos para la comunidad"
        description="Consejos prácticos para aumentar las probabilidades de reencuentro."
      />

      <div className="grid gap-4 md:grid-cols-3">
        {GUNAS.map(({ titulo, texto }) => (
          <article key={titulo} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <LifeBuoy className="mb-3 size-6 text-guauway-primary-dark" aria-hidden="true" />
            <h2 className="text-base font-semibold text-guauway-ink">{titulo}</h2>
            <p className="mt-2 text-sm leading-relaxed text-guauway-muted">{texto}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
