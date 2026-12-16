import type { Metadata } from "next";
import { LernenView } from "@/components/views/lernen";

export const metadata: Metadata = { title: "Lernen" };

export default function Page() {
  return <LernenView />;
}
