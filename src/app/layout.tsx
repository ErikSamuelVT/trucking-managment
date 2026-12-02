import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { THEME_INIT_SCRIPT } from "@/components/theme/theme";
import { ThemeSync } from "@/components/theme/theme-sync";
import { ToastProvider } from "@/components/ui";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TruckingControl",
    template: "%s | TruckingControl",
  },
  description:
    "Administración de operadores, unidades, destinos, bitácora, nóminas y estadísticas de la flotilla.",
};

export const viewport: Viewport = {
  themeColor: "#2563eb",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <ThemeSync />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
