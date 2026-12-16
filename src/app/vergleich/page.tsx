import type { Metadata } from "next";
import { VergleichView } from "@/components/views/vergleich";

export const metadata: Metadata = { title: "Vergleich" };

export default function Page() {
  return <VergleichView />;
}
