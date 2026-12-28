import type { Metadata } from "next";
import { LogIn } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a tu cuenta de GuauWay para publicar y gestionar reportes.",
};

export default function PaginaLogin() {
  return (
    <div className="mx-auto max-w-md space-y-6">
      <PageHeader
        eyebrow="Cuenta GuauWay"
        title="Iniciar sesión"
        description="Crea o accede a tu cuenta para publicar reportes y recibir notificaciones."
      />

      <form
        aria-label="Inicio de sesión (vista previa)"
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <fieldset disabled className="space-y-4 opacity-80">
          <div>
            <label htmlFor="login-correo" className="mb-1.5 block text-sm font-medium text-guauway-ink">
              Correo electrónico
            </label>
            <input
              id="login-correo"
              type="email"
              autoComplete="email"
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-guauway-surface px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="login-clave" className="mb-1.5 block text-sm font-medium text-guauway-ink">
              Contraseña
            </label>
            <input
              id="login-clave"
              type="password"
              autoComplete="current-password"
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-guauway-surface px-3 text-sm"
            />
          </div>
        </fieldset>
        <button
          type="button"
          disabled
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-guauway-primary px-4 text-sm font-semibold text-white opacity-60"
        >
          <LogIn className="size-4" aria-hidden="true" />
          Autenticación disponible en la siguiente fase
        </button>
      </form>
    </div>
  );
}
