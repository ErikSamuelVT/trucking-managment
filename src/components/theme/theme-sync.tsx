"use client";

import { useEffect } from "react";

import { THEME_STORAGE_KEY } from "./theme";

/**
 * Mantiene el tema sincronizado con el sistema mientras el usuario no haya
 * elegido un tema manualmente.
 */
export function ThemeSync() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const applySystemTheme = (matches: boolean) => {
      let stored: string | null = null;

      try {
        stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      } catch {
        /* Sin almacenamiento se mantiene el tema aplicado al cargar. */
      }

      if (stored) {
        return;
      }

      const root = document.documentElement;
      root.classList.toggle("dark", matches);
      root.style.colorScheme = matches ? "dark" : "light";
    };

    const handleChange = (event: MediaQueryListEvent) => {
      applySystemTheme(event.matches);
    };

    media.addEventListener("change", handleChange);

    return () => media.removeEventListener("change", handleChange);
  }, []);

  return null;
}
