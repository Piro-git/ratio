import type { Metadata } from "next";
import { NewsView } from "@/components/views/news";

export const metadata: Metadata = { title: "News" };

export default function Page() {
  return <NewsView />;
}
