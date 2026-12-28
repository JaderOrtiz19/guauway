"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { crearClienteNavegador } from "@/lib/supabase/client";

export function BotonCerrarSesion({
  className = "",
  conTexto = false,
}: {
  className?: string;
  conTexto?: boolean;
}) {
  const router = useRouter();
  const [cerrando, setCerrando] = useState(false);

  async function cerrarSesion() {
    setCerrando(true);
    const supabase = crearClienteNavegador();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
    setCerrando(false);
  }

  return (
    <button
      type="button"
      onClick={cerrarSesion}
      disabled={cerrando}
      aria-label="Cerrar sesión"
      className={className || "boton-secundario"}
    >
      <LogOut className="size-4" aria-hidden="true" />
      {conTexto ? <span>{cerrando ? "Cerrando…" : "Cerrar sesión"}</span> : null}
    </button>
  );
}
