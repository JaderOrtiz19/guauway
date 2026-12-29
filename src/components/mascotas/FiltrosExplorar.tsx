import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { DISTANCIAS_KM, ESPECIES } from "@/lib/constants";
import type { Especie } from "@/types/domain";

export interface ParametrosExplorar {
  especie?: Especie;
  distanciaKm?: number;
  urgente?: boolean;
  q?: string;
}

export function FiltrosExplorar({
  action,
  filtros,
  total,
}: {
  action: string;
  filtros: ParametrosExplorar;
  total: number;
}) {
  const distancia = filtros.distanciaKm;
  const hayFiltros = Boolean(filtros.especie || filtros.urgente || filtros.q || distancia);

  return (
    <form
      action={action}
      method="get"
      aria-label="Filtrar reportes"
      className="tarjeta space-y-4 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-tinta">
          <SlidersHorizontal className="size-4 text-terracota" aria-hidden="true" />
          Encontrar mascotas
        </p>
        <p className="text-xs font-medium text-tinta-suave" aria-live="polite">
          {total} {total === 1 ? "reporte activo" : "reportes activos"}
        </p>
      </div>

      <div className="relative">
        <label htmlFor="buscar-mascotas" className="sr-only">
          Buscar por nombre, raza, color o lugar
        </label>
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-tinta-suave"
          aria-hidden="true"
        />
        <input
          id="buscar-mascotas"
          name="q"
          type="search"
          defaultValue={filtros.q ?? ""}
          placeholder="Busca por nombre, raza, color o barrio…"
          autoComplete="off"
          className="campo pl-10"
        />
      </div>

      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">Especie</legend>
        <Chip name="especie" value="" label="Todas" checked={!filtros.especie} />
        {ESPECIES.map(({ value, label }) => (
          <Chip
            key={value}
            name="especie"
            value={value}
            label={label}
            checked={filtros.especie === value}
          />
        ))}
      </fieldset>

      <div className="flex flex-wrap items-end gap-3 border-t border-borde pt-4">
        <div className="min-w-36 flex-1 sm:max-w-52">
          <label
            htmlFor="filtro-distancia"
            className="mb-1 block text-xs font-semibold text-tinta-suave"
          >
            Distancia desde Santa Marta
          </label>
          <select
            id="filtro-distancia"
            name="distancia"
            defaultValue={distancia ? String(distancia) : ""}
            className="campo"
          >
            <option value="">Todas las distancias</option>
            {DISTANCIAS_KM.map((km) => (
              <option key={km} value={km}>
                Hasta {km} km
              </option>
            ))}
          </select>
        </div>

        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-borde bg-arena px-3.5 text-sm font-medium text-tinta has-[:checked]:border-ambar/50 has-[:checked]:bg-ambar-suave">
          <input
            type="checkbox"
            name="urgente"
            value="1"
            defaultChecked={filtros.urgente}
            className="size-4 accent-ambar"
          />
          Solo urgentes
        </label>

        <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none">
          {hayFiltros ? (
            <Link href={action} className="boton-secundario min-h-11 gap-1.5 px-3">
              <X className="size-4" aria-hidden="true" />
              Limpiar
            </Link>
          ) : null}
          <button type="submit" className="boton-primario min-h-11 flex-1 sm:flex-none">
            Aplicar filtros
          </button>
        </div>
      </div>
    </form>
  );
}

function Chip({
  name,
  value,
  label,
  checked,
}: {
  name: string;
  value: string;
  label: string;
  checked: boolean;
}) {
  return (
    <label className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-borde bg-arena px-4 text-sm font-medium text-tinta-suave transition-colors has-[:checked]:border-terracota has-[:checked]:bg-terracota-cta has-[:checked]:text-on-terracota has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-terracota-texto">
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={checked}
        className="sr-only"
      />
      {label}
    </label>
  );
}
