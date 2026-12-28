import Link from "next/link";
import { PawPrint } from "lucide-react";
import { APP_NAME, RUTAS } from "@/lib/constants";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href={RUTAS.inicio}
      className="inline-flex items-center gap-2.5 rounded-xl text-guauway-ink transition-colors hover:text-guauway-primary-dark"
      aria-label={`${APP_NAME} — Inicio`}
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-guauway-primary text-white shadow-sm">
        <PawPrint className="size-5" aria-hidden="true" />
      </span>
      {!compact && (
        <span className="text-xl font-bold tracking-tight">
          Guau<span className="text-guauway-primary">Way</span>
        </span>
      )}
    </Link>
  );
}
