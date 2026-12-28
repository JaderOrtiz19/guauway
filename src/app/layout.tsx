import type { Metadata, Viewport } from "next";
import { APP_NAME } from "@/lib/constants";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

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
  themeColor: "#1e88e5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
