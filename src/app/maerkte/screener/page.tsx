import type { Metadata } from "next";
import { ScreenerView } from "@/components/views/maerkte";

export const metadata: Metadata = { title: "Screener" };

export default function Page() {
  return <ScreenerView />;
}
