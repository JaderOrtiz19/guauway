import type { Metadata } from "next";
import Link from "next/link";
import { RUTAS } from "@/lib/constants";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Cómo GuauWay usa tu cuenta, las fotos de tus mascotas y la ubicación de los reportes, y cómo puedes eliminar tus datos.",
};

const SECCIONES = [
  { id: "cuenta", titulo: "Tu cuenta" },
  { id: "fotos", titulo: "Fotos de mascotas" },
  { id: "ubicacion", titulo: "Ubicación aproximada" },
  { id: "mensajes", titulo: "Mensajes y contacto" },
  { id: "eliminacion", titulo: "Eliminar tus datos" },
  { id: "cambios", titulo: "Cambios y contacto" },
] as const;

export default function PaginaPrivacidad() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Tus datos, con claridad"
        title="Política de privacidad"
        description="Qué guardamos cuando usas GuauWay, para qué sirve y cómo puedes borrarlo."
      />

      <p className="text-sm text-tinta-suave">Última actualización: 28 de diciembre de 2026</p>

      <div className="lg:grid lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-12">
        <nav
          aria-label="Secciones de la política"
          className="mb-8 rounded-2xl border border-borde bg-papel p-4 lg:mb-0 lg:sticky lg:top-24 lg:self-start"
        >
          <p className="mb-3 text-sm font-semibold text-tinta">En esta página</p>
          <ul className="space-y-1.5">
            {SECCIONES.map(({ id, titulo }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="inline-block rounded-lg py-1 text-sm text-tinta-suave transition-colors hover:text-terracota-oscuro"
                >
                  {titulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="max-w-2xl space-y-10">
          <p className="border-l-2 border-terracota pl-4 text-base leading-relaxed text-tinta">
            GuauWay existe para reunir a las mascotas con sus familias. Para lograrlo necesitamos
            algunos datos tuyos, pero no vendemos tu información ni la usamos para publicidad.
            Esta política explica cada dato que guardamos y qué puedes hacer con él.
          </p>

          <section id="cuenta" className="scroll-mt-24 space-y-3">
            <h2 className="text-display text-xl font-semibold text-tinta">Tu cuenta</h2>
            <p className="text-sm leading-relaxed text-tinta-suave">
              Puedes crear una cuenta con correo y contraseña o entrar con Google. En ambos casos
              guardamos tu correo electrónico, el nombre que nos das o el que comparte Google, y, si
              lo eliges, tu foto de perfil. Con Google solo recibimos los datos básicos de tu perfil:
              nombre, correo y foto. No pedimos acceso a tu correo, tus archivos ni a otros servicios
              de Google.
            </p>
            <p className="text-sm leading-relaxed text-tinta-suave">
              Usamos estos datos para identificarte, permitirte publicar y editar reportes, responder
              mensajes y mantener tu sesión activa de forma segura. También puedes guardar tu teléfono
              y una dirección en tu perfil; son opcionales y nunca aparecen en los reportes públicos.
            </p>
          </section>

          <section id="fotos" className="scroll-mt-24 space-y-3">
            <h2 className="text-display text-xl font-semibold text-tinta">Fotos de mascotas</h2>
            <p className="text-sm leading-relaxed text-tinta-suave">
              Las fotos que adjuntas a un reporte se guardan en el almacenamiento de GuauWay en
              Supabase y se muestran públicamente junto al aviso: esa visibilidad es justamente la
              que permite que un vecino o un refugio reconozca a tu mascota. Las imágenes se limitan
              a formatos JPEG, PNG o WebP y a un máximo de 5 MB.
            </p>
            <p className="text-sm leading-relaxed text-tinta-suave">
              Antes de subir una foto, revisa que no aparezcan otras personas, direcciones exactas,
              placas o documentos. Puedes eliminar un reporte y su foto desde Mi perfil en cualquier
              momento.
            </p>
          </section>

          <section id="ubicacion" className="scroll-mt-24 space-y-3">
            <h2 className="text-display text-xl font-semibold text-tinta">Ubicación aproximada</h2>
            <p className="text-sm leading-relaxed text-tinta-suave">
              Al publicar un reporte, tú eliges un punto en el mapa y escribes una referencia de
              zona. Guardamos ese punto para ubicar el aviso en el mapa interactivo, calcular
              distancias y mostrarte mascotas cercanas. Puedes marcar una esquina, un parque o una
              cuadra en lugar de tu dirección exacta.
            </p>
            <p className="text-sm leading-relaxed text-tinta-suave">
              GuauWay no activa el GPS en segundo plano, no sigue tus desplazamientos y no guarda un
              historial de dónde estás. Solo registramos la ubicación que decides incluir en cada
              reporte.
            </p>
          </section>

          <section id="mensajes" className="scroll-mt-24 space-y-3">
            <h2 className="text-display text-xl font-semibold text-tinta">Mensajes y contacto</h2>
            <p className="text-sm leading-relaxed text-tinta-suave">
              Cuando alguien envía una pista sobre una mascota, puede dejar su teléfono o correo en
              el mensaje. Ese dato de contacto solo lo ve quien publicó el reporte: las reglas de
              acceso de la base de datos impiden que otros usuarios lo lean. Tu correo y tu teléfono
              tampoco se muestran en el listado público de reportes.
            </p>
          </section>

          <section id="eliminacion" className="scroll-mt-24 space-y-3">
            <h2 className="text-display text-xl font-semibold text-tinta">Eliminar tus datos</h2>
            <p className="text-sm leading-relaxed text-tinta-suave">
              Tienes control sobre lo que publicas. Desde{" "}
              <Link href={RUTAS.perfil} className="font-semibold text-terracota-oscuro hover:underline">
                Mi perfil
              </Link>{" "}
              puedes borrar cualquiera de tus reportes, junto con sus fotos y mensajes asociados.
            </p>
            <div className="tarjeta space-y-3 p-5 sm:p-6">
              <h3 className="text-base font-semibold text-tinta">Derecho a eliminar tu cuenta</h3>
              <p className="text-sm leading-relaxed text-tinta-suave">
                Puedes pedir la eliminación completa de tu cuenta en cualquier momento. Al
                confirmarla, borramos tu perfil, tus reportes, tus fotos, tus mensajes y tus
                notificaciones, y cerramos tus sesiones activas. Solo conservamos los datos que una
                obligación legal exija guardar.
              </p>
              <p className="text-sm leading-relaxed text-tinta-suave">
                Para solicitarla, escríbenos a{" "}
                <a
                  href="mailto:privacidad@guauway.app"
                  className="font-semibold text-terracota-oscuro hover:underline"
                >
                  privacidad@guauway.app
                </a>{" "}
                desde el correo asociado a tu cuenta. Atendemos la solicitud en un plazo máximo de
                30 días.
              </p>
            </div>
          </section>

          <section id="cambios" className="scroll-mt-24 space-y-3">
            <h2 className="text-display text-xl font-semibold text-tinta">Cambios y contacto</h2>
            <p className="text-sm leading-relaxed text-tinta-suave">
              Si cambiamos la forma en que tratamos tus datos, actualizaremos esta página y la fecha
              de la parte superior. Para preguntas sobre tu información o sobre esta política,
              escríbenos a{" "}
              <a
                href="mailto:privacidad@guauway.app"
                className="font-semibold text-terracota-oscuro hover:underline"
              >
                privacidad@guauway.app
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
