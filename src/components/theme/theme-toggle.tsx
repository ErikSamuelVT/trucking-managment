"use client";

import { Button } from "@/components/ui";

import { THEME_STORAGE_KEY } from "./theme";

function alternarTema() {
  const root = document.documentElement;
  const nextTheme = root.classList.contains("dark") ? "light" : "dark";
  const isDark = nextTheme === "dark";

  root.classList.toggle("dark", isDark);
  root.style.colorScheme = nextTheme;

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch {
    /* Si el almacenamiento no está disponible, el tema solo dura la sesión. */
  }
}

export function ThemeToggle({ className }: { className?: string }) {
  return (
    <Button
      variant="outline"
      size="iconSm"
      onClick={alternarTema}
      aria-label="Alternar modo claro y oscuro"
      title="Alternar modo claro y oscuro"
      className={className}
    >
      <svg
        className="size-4 dark:hidden"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"
        />
      </svg>
      <svg
        className="hidden size-4 dark:block"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
        />
      </svg>
    </Button>
  );
}
