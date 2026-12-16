import type { Metadata } from "next";
import { EinstellungenView } from "@/components/views/einstellungen";

export const metadata: Metadata = { title: "Einstellungen" };

export default function Page() {
  return <EinstellungenView />;
}
