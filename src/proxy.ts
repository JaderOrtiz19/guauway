import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfigurada } from "@/lib/supabase/env";

/**
 * Refresca la sesión de Supabase en cada petición (Next.js 16 usa `proxy.ts`,
 * que reemplaza al antiguo `middleware.ts`). No bloquea la navegación pública:
 * las rutas protegidas se validarán en Fase 2.
 */
export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request });

  if (!supabaseConfigurada()) return respuesta;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

  const supabase = createServerClient(url, clave, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        respuesta = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          respuesta.cookies.set(name, value, options);
        }
        respuesta.headers.set("cache-control", "private, no-store");
      },
    },
  });

  // Debe ejecutarse antes de devolver la respuesta para no perder el refresh.
  await supabase.auth.getClaims();

  return respuesta;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
