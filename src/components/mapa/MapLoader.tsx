"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";

const LeafletMap = dynamic(() => import("@/components/mapa/LeafletMap"), {
  ssr: false,
  loading: () => (
    <div
      className="flex h-[60vh] min-h-80 w-full items-center justify-center rounded-2xl border border-borde bg-arena-oscuro text-sm font-medium text-tinta-suave"
      role="status"
    >
      Cargando mapa de GuauWay…
    </div>
  ),
});

export type MapLoaderProps = ComponentProps<typeof LeafletMap>;

export function MapLoader(props: MapLoaderProps) {
  return <LeafletMap {...props} />;
}
