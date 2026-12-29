import Link from "next/link";
import { PawPrint } from "lucide-react";
import { APP_NAME, RUTAS } from "@/lib/constants";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href={RUTAS.inicio}
      className="inline-flex items-center gap-2.5 rounded-xl text-tinta transition-opacity hover:opacity-80"
      aria-label={`${APP_NAME} — Inicio`}
    >
      <span className="flex size-10 items-center justify-center rounded-2xl rounded-br-md bg-terracota-cta text-on-terracota shadow-[0_6px_16px_-8px_var(--gw-terracota)]">
        <PawPrint className="size-5" strokeWidth={2.2} aria-hidden="true" />
      </span>
      {!compact && (
        <span className="text-display text-[1.35rem] font-semibold leading-none tracking-tight">
          Guau<span className="text-terracota-texto">Way</span>
        </span>
      )}
    </Link>
  );
}
