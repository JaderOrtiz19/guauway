import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { APP_NAME, PALETA, PALETA_OSCURA } from "@/lib/constants";
import { AppShell } from "@/components/layout/AppShell";
import { ProveedorTema } from "@/components/layout/ProveedorTema";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
  axes: ["SOFT", "WONK"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} · Mascotas perdidas y encontradas`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "GuauWay conecta a familias con mascotas perdidas o encontradas mediante reportes geolocalizados, mapa interactivo y refugios cercanos.",
  applicationName: APP_NAME,
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: PALETA.arena },
    { media: "(prefers-color-scheme: dark)", color: PALETA_OSCURA.arena },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`h-full antialiased ${fraunces.variable} ${jakarta.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://tile.openstreetmap.org" />
      </head>
      <body className="min-h-full flex flex-col">
        <ProveedorTema>
          <AppShell>{children}</AppShell>
        </ProveedorTema>
      </body>
    </html>
  );
}
