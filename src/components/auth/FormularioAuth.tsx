"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  LoaderCircle,
  LogIn,
  Mail,
  UserPlus,
} from "lucide-react";
import { RUTAS } from "@/lib/constants";
import {
  esquemaInicioSesion,
  esquemaNuevaClave,
  esquemaRecuperacion,
  esquemaRegistro,
} from "@/lib/validation";
import { crearClienteNavegador } from "@/lib/supabase/client";

type Modo = "ingresar" | "registro" | "recuperar" | "nueva-clave";

function destinoSeguro(valor: string | null): string {
  if (!valor || !valor.startsWith("/") || valor.startsWith("//")) return RUTAS.perfil;
  return valor;
}

export function FormularioAuth() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [modo, setModo] = useState<Modo>(
    searchParams.get("recuperar") === "1" ? "nueva-clave" : "ingresar",
  );
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const nombre = searchParams.get("nombre");
  const next = destinoSeguro(searchParams.get("next"));

  function cambiarModo(siguiente: Modo) {
    setModo(siguiente);
    setError(null);
    setAviso(null);
  }

  async function ingresar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setAviso(null);
    const datos = new FormData(evento.currentTarget);
    const validacion = esquemaInicioSesion.safeParse({
      email: datos.get("email"),
      password: datos.get("password"),
    });
    if (!validacion.success) {
      setError(validacion.error.issues[0]?.message ?? "Revisa tus datos");
      return;
    }

    setCargando(true);
    const { error: fallo } = await crearClienteNavegador().auth.signInWithPassword(
      validacion.data,
    );
    setCargando(false);

    if (fallo) {
      setError(
        fallo.message.toLowerCase().includes("invalid login credentials")
          ? "Correo o contraseña incorrectos."
          : fallo.message,
      );
      return;
    }
    router.push(next);
    router.refresh();
  }

  async function registrar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setAviso(null);
    const datos = new FormData(evento.currentTarget);
    const validacion = esquemaRegistro.safeParse({
      nombre: datos.get("nombre"),
      email: datos.get("email"),
      password: datos.get("password"),
    });
    if (!validacion.success) {
      setError(validacion.error.issues[0]?.message ?? "Revisa tus datos");
      return;
    }

    setCargando(true);
    const supabase = crearClienteNavegador();
    const { data, error: fallo } = await supabase.auth.signUp({
      email: validacion.data.email,
      password: validacion.data.password,
      options: {
        data: { nombre: validacion.data.nombre },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setCargando(false);

    if (fallo) {
      setError(fallo.message);
      return;
    }
    if (data.session) {
      router.push(next);
      router.refresh();
      return;
    }
    setAviso("¡Cuenta creada! Revisa tu correo para confirmarla y poder iniciar sesión.");
    setModo("ingresar");
  }

  async function recuperar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setAviso(null);
    const datos = new FormData(evento.currentTarget);
    const validacion = esquemaRecuperacion.safeParse({ email: datos.get("email") });
    if (!validacion.success) {
      setError(validacion.error.issues[0]?.message ?? "Escribe un correo válido");
      return;
    }

    setCargando(true);
    const { error: fallo } = await crearClienteNavegador().auth.resetPasswordForEmail(
      validacion.data.email,
      {
        redirectTo: `${window.location.origin}/auth/callback?type=recovery&next=${encodeURIComponent(
          `${RUTAS.login}?recuperar=1`,
        )}`,
      },
    );
    setCargando(false);

    if (fallo) {
      setError(fallo.message);
      return;
    }
    setAviso("Te enviamos un enlace para restablecer tu contraseña. Revisa tu correo.");
  }

  async function nuevaClave(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setAviso(null);
    const datos = new FormData(evento.currentTarget);
    const validacion = esquemaNuevaClave.safeParse({
      password: datos.get("password"),
      confirmacion: datos.get("confirmacion"),
    });
    if (!validacion.success) {
      setError(validacion.error.issues[0]?.message ?? "Revisa las contraseñas");
      return;
    }

    setCargando(true);
    const supabase = crearClienteNavegador();
    const { data: sesion } = await supabase.auth.getUser();
    if (!sesion.user) {
      setCargando(false);
      setError("Abre el enlace de recuperación que llegó a tu correo para crear una nueva clave.");
      return;
    }
    const { error: fallo } = await supabase.auth.updateUser({
      password: validacion.data.password,
    });
    setCargando(false);

    if (fallo) {
      setError(fallo.message);
      return;
    }
    router.push(RUTAS.perfil);
    router.refresh();
  }

  const titulo =
    modo === "registro"
      ? "Crea tu cuenta"
      : modo === "recuperar"
        ? "Recuperar contraseña"
        : modo === "nueva-clave"
          ? "Elige una nueva contraseña"
          : "Bienvenido de nuevo";

  const descripcion =
    modo === "registro"
      ? "Publica reportes, recibe mensajes privados y gestiona tus mascotas desde un solo lugar."
      : modo === "recuperar"
        ? "Te enviaremos un enlace seguro para que puedas entrar de nuevo."
        : modo === "nueva-clave"
          ? "Define una contraseña nueva para tu cuenta de GuauWay."
          : next !== RUTAS.perfil
            ? "Inicia sesión para continuar con la acción que elegiste."
            : "Entra para publicar reportes y seguir el reencuentro de cerca.";

  return (
    <div className="tarjeta mx-auto w-full max-w-md space-y-6 p-6 sm:p-8">
      <div className="space-y-2">
        <h2 className="text-display text-2xl font-semibold text-tinta">{titulo}</h2>
        <p className="text-sm leading-relaxed text-tinta-suave">{descripcion}</p>
        {nombre ? (
          <p className="text-xs font-semibold text-terracota-oscuro">
            Continuarás como {nombre}
          </p>
        ) : null}
      </div>

      {modo !== "nueva-clave" ? (
        <div
          role="tablist"
          aria-label="Opciones de cuenta"
          className="grid grid-cols-2 gap-1 rounded-xl bg-arena p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={modo === "ingresar" || modo === "recuperar"}
            onClick={() => cambiarModo("ingresar")}
            className={`min-h-10 rounded-lg text-sm font-semibold transition-colors ${
              modo === "ingresar" || modo === "recuperar"
                ? "bg-papel text-tinta shadow-sm"
                : "text-tinta-suave hover:text-tinta"
            }`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={modo === "registro"}
            onClick={() => cambiarModo("registro")}
            className={`min-h-10 rounded-lg text-sm font-semibold transition-colors ${
              modo === "registro"
                ? "bg-papel text-tinta shadow-sm"
                : "text-tinta-suave hover:text-tinta"
            }`}
          >
            Crear cuenta
          </button>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-xl bg-terracota-suave px-3.5 py-2.5 text-sm font-medium text-terracota-oscuro">
          {error}
        </p>
      ) : null}
      {aviso ? (
        <p role="status" className="flex items-start gap-2 rounded-xl bg-bosque-suave px-3.5 py-2.5 text-sm font-medium text-bosque">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {aviso}
        </p>
      ) : null}

      {modo === "ingresar" ? (
        <form onSubmit={ingresar} className="space-y-4">
          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
              Correo electrónico
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="tu@correo.com"
              className="campo"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="auth-password" className="text-xs font-semibold text-tinta-suave">
                Contraseña
              </label>
              <button
                type="button"
                onClick={() => cambiarModo("recuperar")}
                className="text-xs font-semibold text-terracota-oscuro hover:underline"
              >
                ¿La olvidaste?
              </button>
            </div>
            <input
              id="auth-password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete="current-password"
              placeholder="••••••••"
              className="campo"
            />
          </div>
          <button type="submit" disabled={cargando} className="boton-primario min-h-11 w-full">
            {cargando ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogIn className="size-4" aria-hidden="true" />
            )}
            {cargando ? "Entrando…" : "Entrar"}
          </button>
        </form>
      ) : null}

      {modo === "registro" ? (
        <form onSubmit={registrar} className="space-y-4">
          <div>
            <label htmlFor="auth-nombre" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
              Tu nombre
            </label>
            <input
              id="auth-nombre"
              name="nombre"
              type="text"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              placeholder="Cómo te llamas"
              className="campo"
            />
          </div>
          <div>
            <label htmlFor="registro-email" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
              Correo electrónico
            </label>
            <input
              id="registro-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="tu@correo.com"
              className="campo"
            />
          </div>
          <div>
            <label htmlFor="registro-password" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
              Contraseña
            </label>
            <input
              id="registro-password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Al menos 6 caracteres"
              className="campo"
            />
          </div>
          <button type="submit" disabled={cargando} className="boton-primario min-h-11 w-full">
            {cargando ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <UserPlus className="size-4" aria-hidden="true" />
            )}
            {cargando ? "Creando cuenta…" : "Crear cuenta"}
          </button>
        </form>
      ) : null}

      {modo === "recuperar" ? (
        <form onSubmit={recuperar} className="space-y-4">
          <div>
            <label htmlFor="recuperar-email" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
              Correo de tu cuenta
            </label>
            <input
              id="recuperar-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="tu@correo.com"
              className="campo"
            />
          </div>
          <button type="submit" disabled={cargando} className="boton-primario min-h-11 w-full">
            {cargando ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Mail className="size-4" aria-hidden="true" />
            )}
            {cargando ? "Enviando enlace…" : "Enviar enlace de recuperación"}
          </button>
          <button
            type="button"
            onClick={() => cambiarModo("ingresar")}
            className="w-full text-center text-sm font-semibold text-tinta-suave hover:text-tinta"
          >
            Volver a iniciar sesión
          </button>
        </form>
      ) : null}

      {modo === "nueva-clave" ? (
        <form onSubmit={nuevaClave} className="space-y-4">
          <div>
            <label htmlFor="nueva-password" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
              Nueva contraseña
            </label>
            <input
              id="nueva-password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Al menos 6 caracteres"
              className="campo"
            />
          </div>
          <div>
            <label htmlFor="confirmar-password" className="mb-1.5 block text-xs font-semibold text-tinta-suave">
              Confirma tu contraseña
            </label>
            <input
              id="confirmar-password"
              name="confirmacion"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              className="campo"
            />
          </div>
          <button type="submit" disabled={cargando} className="boton-primario min-h-11 w-full">
            {cargando ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <KeyRound className="size-4" aria-hidden="true" />
            )}
            {cargando ? "Guardando…" : "Guardar nueva contraseña"}
          </button>
        </form>
      ) : null}

      <p className="flex items-center justify-center gap-1.5 border-t border-borde pt-4 text-xs text-tinta-suave">
        <Link
          href={RUTAS.inicio}
          className="inline-flex items-center gap-1 font-semibold text-terracota-oscuro hover:underline"
        >
          Volver al inicio
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </p>
    </div>
  );
}
