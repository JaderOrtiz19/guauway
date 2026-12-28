"use client";

import dynamic from "next/dynamic";
import type { PuntoMapa } from "@/types/domain";

const LeafletMap = dynamic(() => import("@/components/mapa/LeafletMap"), {
  ssr: false,
  loading: () => (
    <div
      className="flex h-[60vh] min-h-80 w-full items-center justify-center rounded-2xl border border-slate-200 bg-guauway-primary-soft text-sm font-medium text-guauway-primary-dark"
      role="status"
    >
      Cargando mapa de GuauWay…
    </div>
  ),
});

export function MapLoader(props: {
  puntos?: PuntoMapa[];
  centro?: { lat: number; lng: number };
  zoom?: number;
  className?: string;
}) {
  return <LeafletMap {...props} />;
}
