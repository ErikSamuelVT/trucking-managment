import type { Metadata } from "next";

import { requireSession } from "@/modules/auth/lib/session";
import { EstadisticasClient } from "@/modules/estadisticas/components/estadisticas-client";

export const metadata: Metadata = {
  title: "Estadísticas",
};

export default async function EstadisticasPage() {
  await requireSession();

  return <EstadisticasClient />;
}
