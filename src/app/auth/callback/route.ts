import { NextResponse, type NextRequest } from "next/server";
import { crearClienteServidor } from "@/lib/supabase/server";
import { RUTAS } from "@/lib/constants";

const CABECERAS_PRIVADAS = { "Cache-Control": "private, no-store" };

/** Solo permite rutas internas relativas; rechaza URLs absolutas, protocol-relative y barras invertidas. */
function destinoSeguro(valor: string | null, defecto: string): string {
  if (!valor || !valor.startsWith("/") || valor.startsWith("//") || valor.includes("\\")) {
    return defecto;
  }
  if (/[\u0000-\u001F\u007F]/.test(valor)) return defecto;

  try {
    const destino = new URL(valor, "http://guauway.local");
    if (destino.origin !== "http://guauway.local") return defecto;
    if (destino.pathname.startsWith("/auth/")) return defecto;
    return `${destino.pathname}${destino.search}${destino.hash}`;
  } catch {
    return defecto;
  }
}

function redirigir(origen: string, ruta: string) {
  return NextResponse.redirect(`${origen}${ruta}`, {
    status: 303,
    headers: CABECERAS_PRIVADAS,
  });
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const codigo = searchParams.get("code");
  const tipo = searchParams.get("type");
  const siguiente = destinoSeguro(searchParams.get("next"), RUTAS.perfil);

  if (!codigo) {
    return redirigir(origin, `${RUTAS.login}?error=sin-codigo`);
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.exchangeCodeForSession(codigo);
  if (error) {
    return redirigir(origin, `${RUTAS.login}?error=sesion`);
  }

  if (tipo === "recovery" || siguiente.startsWith(`${RUTAS.login}?recuperar=1`)) {
    return redirigir(origin, `${RUTAS.login}?recuperar=1`);
  }

  return redirigir(origin, siguiente);
}
