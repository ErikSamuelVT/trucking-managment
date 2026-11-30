"use client";

import { useEffect, useRef } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { applyRealtimeSession } from "@/lib/supabase/realtime";

const TABLAS = [
  "bitacora_viajes",
  "operadores",
  "unidades",
  "destinos",
] as const;

type UseEstadisticasRealtimeOptions = {
  enabled: boolean;
  onChange: () => void;
  debounceMs?: number;
};

/**
 * Escucha cambios en la bitácora y en los catálogos mientras la sección
 * de Estadísticas está abierta. Agrupa ráfagas de eventos con un debounce
 * (500 ms por defecto) y se reconecta con backoff si el canal falla.
 */
export function useEstadisticasRealtime({
  enabled,
  onChange,
  debounceMs = 500,
}: UseEstadisticasRealtimeOptions): void {
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const client = createSupabaseBrowserClient();
    let active = true;
    let channel: RealtimeChannel | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let debounceTimer: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;

    function programarCambio() {
      if (!active) {
        return;
      }

      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }

      debounceTimer = setTimeout(() => {
        if (active) {
          onChangeRef.current();
        }
      }, debounceMs);
    }

    function programarReintento() {
      if (!active) {
        return;
      }

      if (channel) {
        void client.removeChannel(channel);
        channel = null;
      }

      const delay = Math.min(1000 * 2 ** Math.min(attempt, 4), 15000);
      attempt += 1;

      retryTimer = setTimeout(() => {
        void conectar();
      }, delay);
    }

    async function conectar() {
      if (!active) {
        return;
      }

      const autorizado = await applyRealtimeSession(client);

      if (!active) {
        return;
      }

      if (!autorizado) {
        programarReintento();
        return;
      }

      let canal = client.channel("realtime:estadisticas");

      for (const tabla of TABLAS) {
        canal = canal.on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: tabla,
          },
          programarCambio,
        );
      }

      channel = canal.subscribe((status) => {
        if (!active) {
          return;
        }

        if (status === "SUBSCRIBED") {
          attempt = 0;
        } else if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT"
        ) {
          programarReintento();
        }
      });
    }

    void conectar();

    return () => {
      active = false;

      if (retryTimer) {
        clearTimeout(retryTimer);
      }

      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }

      if (channel) {
        void client.removeChannel(channel);
      }
    };
  }, [enabled, debounceMs]);
}
