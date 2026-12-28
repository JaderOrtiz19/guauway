import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.guauway.app",
  appName: "GuauWay",
  webDir: "out",
  // En desarrollo define CAPACITOR_DEV_URL=http://localhost:3000 para recargar
  // desde next dev. En producción omítelo y Capacitor sirve `webDir` (`out`).
  ...(process.env.CAPACITOR_DEV_URL
    ? { server: { url: process.env.CAPACITOR_DEV_URL, cleartext: true } }
    : {}),
};

export default config;
