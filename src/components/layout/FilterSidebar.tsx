import { SlidersHorizontal } from "lucide-react";
import { DISTANCIAS_KM, ESPECIES, RUTAS } from "@/lib/constants";

export function FilterSidebar({ action = RUTAS.perdidos }: { action?: string }) {
  return (
    <aside
      aria-label="Filtros de búsqueda"
      className="hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:block"
    >
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-guauway-ink">
        <SlidersHorizontal className="size-4 text-guauway-primary-dark" aria-hidden="true" />
        Filtros
      </div>

      <form action={action} method="get" className="space-y-5">
        <div>
          <label htmlFor="filtro-especie" className="mb-1.5 block text-xs font-semibold text-guauway-ink">
            Especie
          </label>
          <select
            id="filtro-especie"
            name="especie"
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-guauway-ink"
          >
            <option value="">Todas</option>
            {ESPECIES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend className="mb-1.5 text-xs font-semibold text-guauway-ink">Distancia</legend>
          <div className="space-y-1.5">
            {DISTANCIAS_KM.map((km) => (
              <label key={km} className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-guauway-ink">
                <input type="radio" name="distancia" value={km} defaultChecked={km === 5} />
                Hasta {km} km
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="filtro-fecha" className="mb-1.5 block text-xs font-semibold text-guauway-ink">
            Fecha del reporte
          </label>
          <select
            id="filtro-fecha"
            name="fecha"
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-guauway-ink"
          >
            <option value="todos">Cualquier fecha</option>
            <option value="hoy">Hoy</option>
            <option value="semana">Última semana</option>
            <option value="mes">Último mes</option>
          </select>
        </div>

        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-guauway-ink">
          <input type="checkbox" name="urgente" value="1" className="size-4 accent-guauway-urgent" />
          Solo casos urgentes
        </label>

        <button
          type="submit"
          className="min-h-11 w-full rounded-xl bg-guauway-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-guauway-primary-dark"
        >
          Aplicar filtros
        </button>
      </form>
    </aside>
  );
}
