import type { Metadata } from "next";
import Link from "next/link";
import { Camera, MapPin, PawPrint } from "lucide-react";
import { ESPECIES, RUTAS, SEXOS } from "@/lib/constants";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Publicar reporte",
  description: "Publica un reporte de mascota perdida o encontrada en GuauWay.",
};

export default function PaginaPublicar() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Colabora"
        title="Publicar un reporte"
        description="Completa los datos de la mascota y su ubicación para que la comunidad pueda ayudar a encontrarla."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <form
          aria-label="Formulario de reporte (vista previa)"
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <fieldset disabled className="space-y-5 opacity-80">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pub-nombre" className="mb-1.5 block text-sm font-medium text-guauway-ink">
                  Nombre de la mascota *
                </label>
                <input
                  id="pub-nombre"
                  name="nombre"
                  placeholder="Ej. Luna"
                  className="min-h-11 w-full rounded-xl border border-slate-200 bg-guauway-surface px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pub-especie" className="mb-1.5 block text-sm font-medium text-guauway-ink">
                  Especie *
                </label>
                <select
                  id="pub-especie"
                  name="especie"
                  className="min-h-11 w-full rounded-xl border border-slate-200 bg-guauway-surface px-3 text-sm"
                >
                  {ESPECIES.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pub-raza" className="mb-1.5 block text-sm font-medium text-guauway-ink">
                  Raza
                </label>
                <input
                  id="pub-raza"
                  name="raza"
                  placeholder="Ej. Criollo"
                  className="min-h-11 w-full rounded-xl border border-slate-200 bg-guauway-surface px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pub-sexo" className="mb-1.5 block text-sm font-medium text-guauway-ink">
                  Sexo
                </label>
                <select
                  id="pub-sexo"
                  name="sexo"
                  className="min-h-11 w-full rounded-xl border border-slate-200 bg-guauway-surface px-3 text-sm"
                >
                  {SEXOS.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pub-color" className="mb-1.5 block text-sm font-medium text-guauway-ink">
                  Color
                </label>
                <input
                  id="pub-color"
                  name="color"
                  className="min-h-11 w-full rounded-xl border border-slate-200 bg-guauway-surface px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pub-edad" className="mb-1.5 block text-sm font-medium text-guauway-ink">
                  Edad aproximada
                </label>
                <input
                  id="pub-edad"
                  name="edad"
                  className="min-h-11 w-full rounded-xl border border-slate-200 bg-guauway-surface px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pub-descripcion" className="mb-1.5 block text-sm font-medium text-guauway-ink">
                Descripción *
              </label>
              <textarea
                id="pub-descripcion"
                name="descripcion"
                rows={4}
                placeholder="Señales particulares, collar, comportamiento…"
                className="w-full rounded-xl border border-slate-200 bg-guauway-surface p-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="pub-ubicacion" className="mb-1.5 block text-sm font-medium text-guauway-ink">
                Ubicación *
              </label>
              <input
                id="pub-ubicacion"
                name="ubicacion_texto"
                placeholder="Barrio, calle o referencia"
                className="min-h-11 w-full rounded-xl border border-slate-200 bg-guauway-surface px-3 text-sm"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium text-guauway-ink">Foto</span>
              <div className="flex min-h-24 items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-guauway-surface text-sm text-guauway-muted">
                <Camera className="size-5" aria-hidden="true" />
                JPG, PNG o WebP · máximo 5 MB
              </div>
            </div>
          </fieldset>

          <p className="rounded-xl bg-guauway-primary-soft px-4 py-3 text-sm text-guauway-primary-dark">
            El registro y la publicación con Storage y PostGIS se activarán en la siguiente fase.
            {" "}
            <Link href={RUTAS.login} className="font-semibold underline">
              Inicia sesión
            </Link>{" "}
            para preparar tu cuenta.
          </p>
        </form>

        <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-guauway-ink">
            <PawPrint className="size-4 text-guauway-primary-dark" aria-hidden="true" />
            Antes de publicar
          </h2>
          <ul className="space-y-3 text-sm text-guauway-muted">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-guauway-primary" aria-hidden="true" />
              Indica una ubicación tan precisa como sea posible; se guardará como punto PostGIS.
            </li>
            <li>Las fotos se suben a Supabase Storage, nunca al disco del servidor.</li>
            <li>No publiques datos de contacto de terceros sin su consentimiento.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
