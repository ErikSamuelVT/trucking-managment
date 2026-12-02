import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { ThemeToggle } from "@/components/theme/theme-toggle";

export const metadata: Metadata = {
  title: "Autenticación",
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-brand-700 dark:text-brand-400"
          >
            TruckingControl
          </Link>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Administración de la flotilla
          </p>
        </div>
        {children}
      </div>
    </main>
  );
}
