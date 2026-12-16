import type { Metadata } from "next";
import { MaerkteView } from "@/components/views/maerkte";

export const metadata: Metadata = { title: "Märkte" };

export default function Page() {
  return <MaerkteView />;
}
