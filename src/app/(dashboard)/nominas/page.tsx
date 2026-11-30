import type { Metadata } from "next";

import { requireSession } from "@/modules/auth/lib/session";
import { NominasClient } from "@/modules/nominas/components/nominas-client";

export const metadata: Metadata = {
  title: "Nóminas",
};

export default async function NominasPage() {
  await requireSession();

  return <NominasClient />;
}
