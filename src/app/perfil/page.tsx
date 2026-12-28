import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, UserRound } from "lucide-react";
import { RUTAS } from "@/lib/constants";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Mi perfil",
  description: "Administra tu cuenta y tus reportes en GuauWay.",
};

export default function PaginaPerfil() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tu espacio"
        title="Mi perfil"
        description="Aquí podrás editar tus datos, avatar y revisar los reportes que has publicado."
      />

      <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <span className="flex size-16 items-center justify-center rounded-full bg-guauway-primary-soft text-guauway-primary-dark">
          <UserRound className="size-8" aria-hidden="true" />
        </span>
        <h2 className="text-lg font-semibold text-guauway-ink">Inicia sesión en GuauWay</h2>
        <p className="max-w-md text-sm text-guauway-muted">
          Tu perfil y tus reportes estarán disponibles cuando accedas con tu cuenta. El panel
          completo de perfil llega en la siguiente fase.
        </p>
        <Link
          href={RUTAS.login}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-guauway-primary px-5 text-sm font-semibold text-white hover:bg-guauway-primary-dark"
        >
          Ir a iniciar sesión
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
