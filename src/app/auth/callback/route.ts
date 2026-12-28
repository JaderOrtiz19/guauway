import { NextResponse, type NextRequest } from "next/server";
import { crearClienteServidor } from "@/lib/supabase/server";
import { RUTAS } from "@/lib/constants";

function destinoSeguro(valor: string | null, defecto: string): string {
  if (!valor || !valor.startsWith("/") || valor.startsWith("//")) return defecto;
  return valor;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const codigo = searchParams.get("code");
  const tipo = searchParams.get("type");
  const siguiente = destinoSeguro(searchParams.get("next"), RUTAS.perfil);

  if (!codigo) {
    return NextResponse.redirect(`${origin}${RUTAS.login}?error=sin-codigo`);
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.exchangeCodeForSession(codigo);
  if (error) {
    return NextResponse.redirect(`${origin}${RUTAS.login}?error=sesion`);
  }

  if (tipo === "recovery" || siguiente.startsWith(`${RUTAS.login}?recuperar=1`)) {
    return NextResponse.redirect(`${origin}${RUTAS.login}?recuperar=1`);
  }

  return NextResponse.redirect(`${origin}${siguiente}`);
}
