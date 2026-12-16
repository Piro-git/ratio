import type { Metadata } from "next";
import { EntdeckenView } from "@/components/views/entdecken";

export const metadata: Metadata = { title: "Entdecken" };

export default function Page() {
  return <EntdeckenView />;
}
