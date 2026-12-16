import type { Metadata } from "next";
import { ProfilView } from "@/components/views/profil";

export const metadata: Metadata = { title: "Profil" };

export default function Page() {
  return <ProfilView />;
}
